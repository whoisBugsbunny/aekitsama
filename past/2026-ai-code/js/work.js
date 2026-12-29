import { revealOnScroll, tiltOnHover } from "./animations.js";
import { otherProjects, projects } from "./data/projects.js";
import { startSlideshow } from "./slideshow.js";

const list = document.getElementById("work-list");
const template = document.getElementById("project-template");

/** Adds one element per text, or removes the parent when there are none. */
function addTexts(parent, tagName, texts = []) {
	if (texts.length === 0) parent.remove();
	for (const text of texts) {
		const element = document.createElement(tagName);
		element.textContent = text;
		parent.append(element);
	}
}

function createProject(project) {
	const card = template.content.cloneNode(true).firstElementChild;

	card.querySelector(".project-title").textContent = project.title;
	card.querySelector(".project-summary").textContent = project.summary;

	addTexts(card.querySelector(".project-tags"), "span", project.tags);
	addTexts(card.querySelector(".project-architecture"), "li", project.architecture);
	if (!project.ai) card.querySelector(".badge-ai").remove();
	if (!project.team) card.querySelector(".badge-team").remove();

	const link = card.querySelector(".project-link");
	if (project.url) {
		link.href = project.url;
	} else {
		link.classList.add("is-private");
		link.innerHTML = 'Private Product <i class="fa-solid fa-lock"></i>';
	}

	const frame = card.querySelector(".project-image");
	const images = project.images ?? ["NoImg.jpg"];
	startSlideshow(frame, images.map((name) => `/past/2026-ai-code/images/projects/${name}`), project.title);
	tiltOnHover(frame);

	return card;
}

export function renderProjects() {
	const cards = projects.map(createProject);
	const otherCards = otherProjects.map(createProject);
	document.getElementById("projects").replaceChildren(...cards);
	document.getElementById("other-projects").replaceChildren(...otherCards);
	revealOnScroll([...cards, ...otherCards], list);
}
