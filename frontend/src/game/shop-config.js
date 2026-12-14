/**
 * WORM ARENA - Central Shop Configuration & Monetization Architecture
 *
 * PHASE 1: FREE IN-GAME SHOP
 * - Every Skin, Customization Item, Power-Up, and Special Item is ₹0 (FREE).
 * - Zero real-money gateways, zero ads, and zero coin deductions in FREE mode.
 * - Architecture is pre-wired so switching `currentPurchaseMode` to 'PAID'
 *   activates virtual coin pricing without rebuilding the shop UI or save system.
 */
window.WormArena = window.WormArena || {};

(function(ns) {
  'use strict';

  const SHOP_CONFIG = {
    version: '2.0.0-phase1-free',
    currentPrice: 0,
    currencySymbol: '₹',
    currentPurchaseMode: 'FREE', // 'FREE' | 'PAID'
    futurePurchaseMode: 'PAID',
    futurePaymentIntegration: 'DISABLED',
    allowRealMoneyPayments: false,
    showAdvertisements: false,
    validateOnServerInMultiplayer: true,

    /**
     * Returns the active price for any item based on currentPurchaseMode.
     * In Phase 1 ('FREE'), every item is strictly 0.
     */
    getEffectivePrice(itemOrPrice) {
      if (this.currentPurchaseMode === 'FREE') {
        return 0;
      }
      if (typeof itemOrPrice === 'number') return Math.max(0, itemOrPrice);
      if (itemOrPrice && typeof itemOrPrice.futurePrice === 'number') {
        return Math.max(0, itemOrPrice.futurePrice);
      }
      return 0;
    },

    /**
     * Returns the formatted price tag shown on Shop & Customizer buttons.
     */
    getPriceBadge(itemOrPrice) {
      if (this.currentPurchaseMode === 'FREE') {
        return `${this.currencySymbol}0 • FREE`;
      }
      const p = this.getEffectivePrice(itemOrPrice);
      return p === 0 ? 'FREE' : `🪙 ${p}`;
    }
  };

  ns.SHOP_CONFIG = SHOP_CONFIG;
})(window.WormArena);
