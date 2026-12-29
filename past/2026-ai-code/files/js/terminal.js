// A small pretend terminal for looking around the site's files.

import { siteTree } from "../data/site-tree.js";

const terminal = document.getElementById("terminal");
const output = document.getElementById("terminal-output");
const body = document.getElementById("terminal-body");
const form = document.getElementById("terminal-form");
const input = document.getElementById("terminal-input");
const promptText = document.getElementById("terminal-prompt");

let folder = []; // current folder as a list of names, [] is the top
const history = [];
let historyIndex = 0;

const isFolder = (item) => item !== null && typeof item === "object";
const getPrompt = () => `aekitsama/${["home", ...folder].join("/")} $`;
const toUrl = (path) => `/past/2026-ai-code/${path.map(encodeURIComponent).join("/")}`;

/** Turns text such as "../docs" into a list of names, starting from the current folder. */
function resolvePath(text = "") {
	const path = text.startsWith("/") ? [] : [...folder];
	for (const part of text.split("/")) {
		if (part === "..") path.pop();
		else if (part !== "" && part !== ".") path.push(part);
	}
	return path;
}

/** The folder object, null for a file, or undefined when nothing is there. */
function findItem(path) {
	return path.reduce((item, name) => (isFolder(item) && Object.hasOwn(item, name) ? item[name] : undefined), siteTree);
}

function print(...parts) {
	const line = document.createElement("div");
	line.append(...parts); // text is added as text, never as HTML
	output.append(line);
}

function createFileLink(path) {
	const link = document.createElement("a");
	link.href = toUrl(path);
	link.target = "_blank";
	link.textContent = path.at(-1);
	return link;
}

function printTree(tree, path, withLinks, indent = "") {
	const names = Object.keys(tree);
	names.forEach((name, index) => {
		const isLast = index === names.length - 1;
		const itemPath = [...path, name];
		const showLink = withLinks && !isFolder(tree[name]);
		print(`${indent}${isLast ? "└── " : "├── "}`, showLink ? createFileLink(itemPath) : name);
		if (isFolder(tree[name])) printTree(tree[name], itemPath, withLinks, indent + (isLast ? "    " : "│   "));
	});
}

function listFolder(target) {
	const item = findItem(resolvePath(target));
	if (!isFolder(item)) return print(`No such folder: ${target}`);
	for (const name of Object.keys(item)) print(isFolder(item[name]) ? `${name}/` : name);
}

const commands = {
	help: {
		about: "Shows this list.",
		run: () => Object.entries(commands).forEach(([name, command]) => print(`${name.padEnd(12)}${command.about}`)),
	},
	ls: { about: "Lists a folder: ls docs", run: listFolder },
	dir: { about: "Same as ls.", run: listFolder },
	cd: {
		about: "Changes folder: cd docs, cd ..",
		run(target) {
			const path = resolvePath(target ?? "/");
			if (isFolder(findItem(path))) folder = path;
			else print(`No such folder: ${target}`);
		},
	},
	open: {
		about: "Opens a file: open docs/resume1.pdf",
		run(target) {
			const path = resolvePath(target);
			if (target && findItem(path) === null) window.open(toUrl(path), "_blank", "noopener");
			else print(target ? `No such file: ${target}` : "Which file? Try: open docs/resume1.pdf");
		},
	},
	tree: { about: "Shows every file as a tree.", run: () => printTree(findItem(folder), folder, false) },
	"url-tree": { about: "Shows the tree with links.", run: () => printTree(findItem(folder), folder, true) },
	clear: { about: "Clears the screen.", run: () => output.replaceChildren() },
};

function runCommand(text) {
	const prompt = document.createElement("span");
	prompt.className = "terminal-prompt";
	prompt.textContent = getPrompt();
	print(prompt, ` ${text}`);

	const [name, ...rest] = text.trim().split(/\s+/);
	if (name === "") return;
	history.push(text);
	historyIndex = history.length;
	if (Object.hasOwn(commands, name)) commands[name].run(rest.join(" ") || undefined);
	else print(`Command "${name}" not found. Try "help".`);
}

export function startTerminal() {
	print('Welcome to the Terminal! Try "help".');
	promptText.textContent = getPrompt();

	form.addEventListener("submit", (event) => {
		event.preventDefault();
		runCommand(input.value);
		input.value = "";
		promptText.textContent = getPrompt();
		body.scrollTop = body.scrollHeight;
	});

	input.addEventListener("keydown", (event) => {
		const step = { ArrowUp: -1, ArrowDown: 1 }[event.key];
		if (!step) return;
		event.preventDefault();
		historyIndex = Math.min(Math.max(historyIndex + step, 0), history.length);
		input.value = history[historyIndex] ?? "";
	});

	// Clicking anywhere in the terminal starts typing, unless text is being selected or a link clicked.
	terminal.addEventListener("click", (event) => {
		if (!event.target.closest("a") && getSelection().isCollapsed) input.focus();
	});
}
