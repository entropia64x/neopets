// ==UserScript==
// @name        Neopets Healing Springs
// @namespace   https://github.com/entropia64x/
// @icon        https://www.neopets.com/favicon.ico
// @version     1.3.0
// @match       *://www.neopets.com/faerieland/springs.phtml*
// @grant       GM_setValue
// @grant       GM_getValue
// @author      entropia64x
// @description Heals pets and buys Healing Potion XX every 30 minutes
// ==/UserScript==

(function () {
  'use strict';

  const potionText = 'Healing Potion XX(';
  let deadline = new Date().getTime + 30 * 60 * 1000 + 1000;

  function getPotionLink() {
    return [...document.links].find((link) => link.textContent.includes(potionText));
  }

  function go(url = '') {
    location.href = `springs.phtml${url}`;
  }

  function countdown() {
    const parent = document.querySelector('.navsub-right__2020');
    if (!parent) return;

    const countdowna = document.createElement('a');
    const countdowndiv = document.createElement('div');
    const spancountdown = document.createElement('span');

    countdowndiv.className = 'navsub-np-meter__2020';
    spancountdown.className = 'np-text__2020';
    spancountdown.id = 'countdownanchor';

    parent.insertBefore(countdowna, parent.firstChild);
    countdowna.appendChild(countdowndiv);
    countdowndiv.appendChild(spancountdown);

    let x = setInterval(() => {
      let t = deadline - Date.now();

      let minutes = Math.floor((t % (1000 * 60 * 60)) / (1000 * 60));
      let seconds = Math.floor((t % (1000 * 60)) / 1000);

      spancountdown.textContent = `${minutes}m ${seconds}s`;

      if (t <= 0) {
        clearInterval(x);
        go();
      }
    }, 1000);
  }

  const form = [...document.forms].find((form) => form.method.toLowerCase() === 'post');

  const petsHealed = GM_getValue('petsHealed', false);
  const potionBought = GM_getValue('potionBought', false);

  if (form) {
    if (!petsHealed) {
      GM_setValue('petsHealed', true);
      form.submit();
      return;
    }

    const link = getPotionLink();
    GM_setValue('potionBought', true);

    if (link) {
      link.click();
      return;
    }
  }

  const button = document.querySelector('button');

  if (button && !potionBought) {
    go();
    return;
  }

  GM_setValue('petsHealed', false);
  GM_setValue('potionBought', false);

  countdown();
})();
