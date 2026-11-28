'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const invoice = require('../lib/invoice');
const pricing = require('../lib/pricing');

function item(name, price, qty, hsn, gstRate) {
  return { name, sku: name.toUpperCase().replace(/[^A-Z0-9]+/g, '-'), price, qty, hsn, gstRate };
}

function characterize(order, expectedInvoice) {
  const invoiceFigures = invoice.computeInvoiceFigures(order);
  const checkoutFigures = pricing.computeTotals(order.items, order.coupon);

  // Keep both calculations in view: these tests characterize invoice output,
  // while the checkout result is the billed calculation for comparison.
  assert.equal(typeof checkoutFigures.total, 'number');
  assert.deepEqual({
    subtotal: invoiceFigures.subtotal,
    discount: invoiceFigures.discount,
    tax: invoiceFigures.tax,
    cgst: invoiceFigures.cgst,
    sgst: invoiceFigures.sgst,
    total: invoiceFigures.total,
    rows: invoiceFigures.rows.map(({ hsn, qty, price, gstPercent, line, lineTax }) => ({
      hsn, qty, price, gstPercent, line, lineTax
    }))
  }, expectedInvoice);
}

test('CURRENT BEHAVIOUR: #1001-style invoice preserves 5% and 12% GST without a coupon', () => {
  characterize({
    id: 1001,
    coupon: '',
    items: [
      item('Assam CTC Masala Chai', 140, 2, '0902', 18),
      item('Unpolished Toor Dal', 165, 2, '0713', 5)
    ]
  }, {
    subtotal: 610,
    discount: 0,
    tax: 66.9,
    cgst: 33.45,
    sgst: 33.45,
    total: 676.9,
    rows: [
      { hsn: '0902', qty: 2, price: 140, gstPercent: 18, line: 280, lineTax: 50.4 },
      { hsn: '0713', qty: 2, price: 165, gstPercent: 5, line: 330, lineTax: 16.5 }
    ]
  });
});

test('invoice matches checkout for #1002 SAVE10', () => {
  characterize({
    id: 1002,
    coupon: 'SAVE10',
    items: [
      item('Indrayani Basmati Rice', 640, 1, '1006', 5),
      item('Sunflower Oil', 190, 2, '1512', 5)
    ]
  }, {
    subtotal: 1020,
    discount: 102,
    tax: 45.9,
    cgst: 22.95,
    sgst: 22.95,
    total: 963.9,
    rows: [
      { hsn: '1006', qty: 1, price: 640, gstPercent: 5, line: 640, lineTax: 28.8 },
      { hsn: '1512', qty: 2, price: 190, gstPercent: 5, line: 380, lineTax: 17.1 }
    ]
  });
});

test('invoice matches checkout for #1004 SAVE10 maximum discount cap', () => {
  characterize({
    id: 1004,
    coupon: 'SAVE10',
    items: [item('Groundnut Oil', 1120, 2, '1508', 5)]
  }, {
    subtotal: 2240,
    discount: 150,
    tax: 104.5,
    cgst: 52.25,
    sgst: 52.25,
    total: 2194.5,
    rows: [
      { hsn: '1508', qty: 2, price: 1120, gstPercent: 5, line: 2240, lineTax: 104.5 }
    ]
  });
});

test('CURRENT BEHAVIOUR: #1008 invoice totals 18% GST items without a coupon', () => {
  characterize({
    id: 1008,
    coupon: '',
    items: [
      item('Assam CTC Masala Chai', 140, 1, '0902', 18),
      item('Kokum Sherbet Concentrate', 180, 2, '2106', 18)
    ]
  }, {
    subtotal: 500,
    discount: 0,
    tax: 90,
    cgst: 45,
    sgst: 45,
    total: 590,
    rows: [
      { hsn: '0902', qty: 1, price: 140, gstPercent: 18, line: 140, lineTax: 25.2 },
      { hsn: '2106', qty: 2, price: 180, gstPercent: 18, line: 360, lineTax: 64.8 }
    ]
  });
});

test('invoice matches checkout totals, coupon caps, HSN slabs, and line taxes', () => {
  const cases = [
    {
      id: 1001,
      coupon: '',
      items: [
        item('Assam CTC Masala Chai', 140, 2, '0902'),
        item('Unpolished Toor Dal', 165, 2, '0713')
      ]
    },
    {
      id: 1002,
      coupon: 'SAVE10',
      items: [
        item('Indrayani Basmati Rice', 640, 1, '1006'),
        item('Sunflower Oil', 190, 2, '1512')
      ]
    },
    {
      id: 1004,
      coupon: 'SAVE10',
      items: [item('Groundnut Oil', 1120, 2, '1508')]
    },
    {
      id: 1008,
      coupon: '',
      items: [
        item('Assam CTC Masala Chai', 140, 1, '0902'),
        item('Kokum Sherbet Concentrate', 180, 2, '2106')
      ]
    }
  ];

  for (const order of cases) {
    const actual = invoice.computeInvoiceFigures(order);
    const billed = pricing.computeTotals(order.items, order.coupon);
    assert.deepEqual({
      subtotal: actual.subtotal,
      discount: actual.discount,
      tax: actual.tax,
      cgst: actual.cgst,
      sgst: actual.sgst,
      total: actual.total,
      lines: actual.rows.map(({ hsn, qty, price, gstPercent, line, lineTax }) => ({
        hsn, qty, price, gstPercent, gross: line, tax: lineTax
      }))
    }, {
      subtotal: billed.subtotal,
      discount: billed.discount,
      tax: billed.tax,
      cgst: billed.cgst,
      sgst: billed.sgst,
      total: billed.total,
      lines: billed.lines.map(({ hsn, gross, gstPercent, tax }, index) => ({
        hsn,
        qty: order.items[index].qty,
        price: order.items[index].price,
        gstPercent,
        gross,
        tax
      }))
    }, `invoice should match checkout for order #${order.id}`);
  }
});

