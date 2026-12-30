// ==UserScript==
// @name        Neopets Healing Springs
// @namespace   https://github.com/entropia64x/
// @icon        https://www.neopets.com/favicon.ico
// @version     1.2.0
// @match       *://www.neopets.com/faerieland/springs.phtml*
// @grant       GM_setValue
// @grant       GM_getValue
// @author      entropia64x
// @description Select 'Heal my pets' and buys Healing Potion XX each 30 minutes
// ==/UserScript==

(function () {
  'use strict';
  const potionText = 'Healing Potion XX(';
  let deadline = new Date().getTime();
  deadline += 30 * 60 * 1000 + 1000;

  function getForm(forms) {
    for (let form of forms) {
      if (form?.method == 'post') {
        return form;
      }
    }

    return false;
  }

  function getPotionLink(links) {
    for (let link of links) {
      if (link.textContent.includes(potionText)) {
        return link;
      }
    }

    return false;
  }

  function go(url = '') {
    url = `springs.phtml${url}`;
    location.href = url;
    return;
  }

  function reload() {
    go();
  }

  function countdown() {
    const parent = document.querySelector('.navsub-right__2020');
    const countdowna = document.createElement('a');
    const countdowndiv = document.createElement('div');
    const spancountdown = document.createElement('span');

    countdowndiv.className = 'navsub-np-meter__2020';
    parent.insertBefore(countdowna, parent.firstChild);
    countdowna.appendChild(countdowndiv);
    spancountdown.setAttribute('class', 'np-text__2020');
    spancountdown.setAttribute('id', 'countdownanchor');
    countdowndiv.appendChild(spancountdown);

    let x = setInterval(function () {
      let now = new Date().getTime();

      let t = deadline - now;

      let minutes = Math.floor((t % (1000 * 60 * 60)) / (1000 * 60));
      let seconds = Math.floor((t % (1000 * 60)) / 1000);

      spancountdown.textContent = minutes + 'm ' + seconds + 's ';

      if (t <= 0) {
        clearInterval(x);
        reload();
      }
    }, 1000);
  }

  const form = getForm(document.forms);
  const petsHealed = GM_getValue('petsHealed', false);
  const potionBought = GM_getValue('potionBought', false);

  if (form) {
    if (!petsHealed) {
      form.submit();
      GM_setValue('petsHealed', true);
      return;
    }

    const link = getPotionLink(document.links);
    GM_setValue('potionBought', true);

    if (link) {
      link.click();
      return;
    }
  }

  const button = document.querySelector('button');

  if (button) {
    if (!potionBought) {
      go();
      return;
    }
  }

  GM_setValue('petsHealed', false);
  GM_setValue('potionBought', false);

  countdown();
})();
