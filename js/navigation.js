// Shows the page named in the address: #home, #work or #contact.

const pages = {
	home: document.getElementById("home-page"),
	work: document.getElementById("work-page"),
	contact: document.getElementById("contact-page"),
};

/** firstVisit: functions to run the first time a page is opened, by page name. */
export function startNavigation(firstVisit) {
	const visited = new Set();

	function showCurrentPage() {
		const hash = location.hash.slice(1);
		const current = Object.hasOwn(pages, hash) ? hash : "home";

		if (!visited.has(current)) {
			visited.add(current);
			firstVisit[current]?.();
		}

		for (const [name, page] of Object.entries(pages)) {
			page.classList.toggle("not-active", name !== current);
			page.inert = name !== current;
		}
		for (const link of document.querySelectorAll(".nav-links a")) {
			if (link.hash === `#${current}`) link.setAttribute("aria-current", "page");
			else link.removeAttribute("aria-current");
		}
	}

	addEventListener("hashchange", showCurrentPage);
	showCurrentPage();
}
