// Ink grain: injects the tileable paper-grain pattern used as the paint for the
// 2px connector lines (see .ink-grain rules in styles.css), then switches the
// page on with an `ink-grain` class. Without this script every line and border
// stays a plain solid white, so nothing breaks if it fails to load.
(function () {
  var NS = 'http://www.w3.org/2000/svg';
  if (document.getElementById('ink-grain-defs')) return;

  var svg = document.createElementNS(NS, 'svg');
  svg.setAttribute('id', 'ink-grain-defs');
  svg.setAttribute('aria-hidden', 'true');
  svg.setAttribute('focusable', 'false');
  svg.setAttribute('width', '0');
  svg.setAttribute('height', '0');
  svg.style.cssText = 'position:absolute;width:0;height:0;overflow:hidden;pointer-events:none';

  var defs = document.createElementNS(NS, 'defs');

  var pattern = document.createElementNS(NS, 'pattern');
  pattern.setAttribute('id', 'ink-grain');
  pattern.setAttribute('patternUnits', 'userSpaceOnUse');
  pattern.setAttribute('width', '256');
  pattern.setAttribute('height', '256');

  var image = document.createElementNS(NS, 'image');
  image.setAttribute('href', 'images/ink-grain.png');
  image.setAttribute('width', '256');
  image.setAttribute('height', '256');
  image.setAttribute('preserveAspectRatio', 'none');

  pattern.appendChild(image);
  defs.appendChild(pattern);
  svg.appendChild(defs);
  (document.body || document.documentElement).appendChild(svg);
  document.documentElement.classList.add('ink-grain');
})();
