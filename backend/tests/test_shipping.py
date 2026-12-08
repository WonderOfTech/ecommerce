import pytest
from backend.main import calc_shipping, SHIPPING_THRESHOLD, SHIPPING_FEE

def test_free_shipping_at_threshold():
    assert calc_shipping(SHIPPING_THRESHOLD) == 0.0

def test_free_shipping_above_threshold():
    assert calc_shipping(600_000) == 0.0

def test_paid_shipping_below_threshold():
    assert calc_shipping(499_999) == SHIPPING_FEE

def test_paid_shipping_zero_subtotal():
    assert calc_shipping(0) == SHIPPING_FEE

def test_total_with_shipping():
    subtotal = 190_000
    fee = calc_shipping(subtotal)
    assert fee == SHIPPING_FEE
    assert subtotal + fee == 220_000

def test_total_without_shipping():
    subtotal = 500_000
    fee = calc_shipping(subtotal)
    assert fee == 0.0
    assert subtotal + fee == 500_000
