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