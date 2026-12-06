// Distant Shadows pages get their own orange, black and white theme (see extra.css)
if (window.location.pathname.indexOf("/distant-shadows/") !== -1) {
  document.documentElement.classList.add("ds-theme");
}


// Header: the logo and the site title link to the documentation home page.
// The tabs bar gets a "Back to Etherion Designs" link on the right.
document.addEventListener("DOMContentLoaded", function () {
  var logo = document.querySelector(".md-header__button.md-logo");
  var home = logo ? logo.getAttribute("href") : "/";   // MkDocs points the logo at the site root

  var title = document.querySelector(".md-header__title .md-header__topic:first-child .md-ellipsis");
  if (title && !title.closest("a")) {
    var link = document.createElement("a");
    link.setAttribute("href", home);
    link.style.color = "inherit";
    title.parentNode.insertBefore(link, title);
    link.appendChild(title);
  }

  var tabs = document.querySelector(".md-tabs .md-grid");
  if (tabs && !tabs.querySelector(".md-tabs__back")) {
    var back = document.createElement("a");
    back.className = "md-tabs__back";
    back.setAttribute("href", "https://www.etheriondesigns.com");
    back.textContent = "Back to Etherion Designs";
    tabs.appendChild(back);
  }
});


// Wrap standalone "PRO" text in a glowing purple span
function wrapProText(root) {
  const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, {
    acceptNode: function (node) {
      if (!/\bPRO\b/.test(node.nodeValue)) return NodeFilter.FILTER_REJECT;
      if (node.parentElement.closest(".pro-glow, script, style, code, pre")) {
        return NodeFilter.FILTER_REJECT;
      }
      return NodeFilter.FILTER_ACCEPT;
    },
  });

  const nodes = [];
  let n;
  while ((n = walker.nextNode())) nodes.push(n);

  nodes.forEach(function (node) {
    const parts = node.nodeValue.split(/(\bPRO\b)/);
    if (parts.length === 1) return;
    const frag = document.createDocumentFragment();
    parts.forEach(function (part) {
      if (part === "PRO") {
        const span = document.createElement("span");
        span.className = "pro-glow";
        span.textContent = part;
        frag.appendChild(span);
      } else if (part) {
        frag.appendChild(document.createTextNode(part));
      }
    });
    node.parentNode.replaceChild(frag, node);
  });
}

document.addEventListener("DOMContentLoaded", function () {
  const content = document.querySelector(".md-typeset");
  if (content) wrapProText(content);

  const navLinks = document.querySelectorAll(".md-nav__link");
  navLinks.forEach(function (link) {
    wrapProText(link);
  });
});


// Search stays inside the product you are reading.
// On a Distant Shadows page, the search bar only finds Distant Shadows pages; on a Foliage
// page, only Foliage pages; and so on. The docs home page still searches everything.
// The product is the active top-level section in the left menu (the same as the active tab),
// so a new product added to docs/.pages works without changing this code.
(function () {
  var dataGetter = Object.getOwnPropertyDescriptor(MessageEvent.prototype, "data");
  if (!dataGetter || !dataGetter.get || !dataGetter.configurable) return;

  // First folder of a page address, relative to the site root ("" for the docs home page).
  function firstFolder(path) {
    var first = path.replace(/^\/+/, "").split("/")[0];
    try { return decodeURIComponent(first); } catch (e) { return first; }
  }

  // The site root, read from Material's own settings on the page.
  function siteRoot() {
    var config = document.getElementById("__config");
    var base = config ? JSON.parse(config.textContent).base : "/";
    return new URL(base, window.location.href).pathname;
  }

  // Folders that belong to the product being read, or null to search everything.
  function productFolders() {
    var section = document.querySelector(".md-nav--primary > .md-nav__list > .md-nav__item--active");
    if (!section) return null;
    var root = siteRoot();
    var folders = {};
    section.querySelectorAll("a.md-nav__link[href]").forEach(function (link) {
      var path = new URL(link.href, window.location.href).pathname;
      if (path.indexOf(root) === 0) folders[firstFolder(path.slice(root.length))] = true;
    });
    var names = Object.keys(folders);
    if (names.length === 0 || (names.length === 1 && names[0] === "")) return null;   // docs home page
    return folders;
  }

  // Material's search runs in a background worker and sends its results back as a message
  // (type 3). The results are cut down to the current product before the search box reads them,
  // so the result count and the list both only show this product's pages.
  Object.defineProperty(MessageEvent.prototype, "data", {
    configurable: true,
    enumerable: dataGetter.enumerable,
    get: function () {
      var message = dataGetter.get.call(this);
      if (message && message.type === 3 && message.data && Array.isArray(message.data.items) &&
          typeof Worker !== "undefined" && this.target instanceof Worker && !message.scopedToProduct) {
        var folders = productFolders();
        if (folders) {
          message.data.items = message.data.items.filter(function (page) {
            return page.length > 0 && folders[firstFolder(page[0].location)] === true;
          });
        }
        message.scopedToProduct = true;
      }
      return message;
    },
  });

  // The search box says which product it searches, e.g. "Search Distant Shadows".
  document.addEventListener("DOMContentLoaded", function () {
    var input = document.querySelector(".md-search__input");
    var tab = document.querySelector(".md-tabs__item--active .md-tabs__link");
    if (input && tab && productFolders()) input.setAttribute("placeholder", "Search " + tab.textContent.trim());
  });
})();
