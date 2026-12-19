/** "JANE DOE" -> "Jane Doe"; names already written in mixed case are kept as they are. */
function displayName(name, lang) {
  if (name !== name.toLocaleUpperCase(lang)) return name;
  return name.toLocaleLowerCase(lang).replace(/(^|[\s'-])(\p{L})/gu, (m, sep, letter) => sep + letter.toLocaleUpperCase(lang));
}

/**
 * Renders the A4 print layout into a hidden #print-root. print.css shows only that element when
 * printing, so both the "Download PDF" button and Ctrl/Cmd+P produce the same document.
 * While printing, <html> gets .is-printing so the screen layout matches the printed one: mobile
 * browsers count PDF pages from the screen layout and would otherwise drop the last pages.
 */
export function initPrint({ html, vm, render, lang, layoutHref }) {
  const printRoot = document.createElement('div');
  printRoot.id = 'print-root';
  printRoot.hidden = true;
  printRoot.setAttribute('aria-hidden', 'true');
  printRoot.innerHTML = html;
  render(printRoot, vm);
  document.body.append(printRoot);

  const link = document.createElement('link');
  link.rel = 'stylesheet';
  link.href = layoutHref;
  document.head.append(link);

  // The browser proposes the document title as the PDF file name: "CV - Jane Doe (en)".
  const fileName = `CV - ${displayName(vm.name, lang)} (${lang})`;
  const root = document.documentElement;
  let previousTitle = document.title;
  const startPrint = () => {
    if (root.classList.contains('is-printing')) return;
    previousTitle = document.title;
    document.title = fileName;
    root.classList.add('is-printing');
  };
  const endPrint = () => {
    if (!root.classList.contains('is-printing')) return;
    root.classList.remove('is-printing');
    document.title = previousTitle;
  };
  window.addEventListener('beforeprint', startPrint);
  window.addEventListener('afterprint', endPrint);

  for (const button of document.querySelectorAll('[data-print-pdf]')) {
    button.addEventListener('click', () => {
      // Lay out the A4 document on screen before the dialog opens: some mobile browsers
      // paginate before (or without) firing beforeprint.
      startPrint();
      void printRoot.offsetHeight;
      window.print();
    });
  }
}
