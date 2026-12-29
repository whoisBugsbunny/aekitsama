import { numberChildren } from "./animations.js";
import { contacts } from "./data/contacts.js";

const list = document.getElementById("contact-list");
const template = document.getElementById("contact-template");

function createContact(contact) {
	const link = template.content.cloneNode(true).firstElementChild;
	link.href = contact.url;
	link.querySelector("i").className = contact.icon;
	link.querySelector("span").textContent = contact.text;
	link.setAttribute("aria-label", `${contact.site}: ${contact.text}`);
	return link;
}

export function renderContacts() {
	list.replaceChildren(...contacts.map(createContact));
	numberChildren(list);
}
