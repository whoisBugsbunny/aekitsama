// To add a project, copy a block and put its screenshot in /images/projects/.
// Leave out "url" for a private project and "image" if there is no screenshot yet.
// For a project built with AI, use "architecture" (the design ideas behind it) instead of "tags".
export const projects = [
	{
		title: "One For All",
		summary: "Shared login, roles and data API for all my projects, with an admin control room.",
		architecture: [
			"One account works in every app; each app is only a project code",
			"Access is decided by membership, role and project mode",
			"The same rules are enforced twice: in the API and in the database",
			"The API keeps no state, so it can restart or scale freely",
		],
		image: "one-for-all.webp",
		url: "https://ofa.aekitsama.com",
	},
	{
		title: "Calcwork",
		summary: "Calculator for everyday, scientific, programming, conversion and business maths.",
		architecture: [
			"Its own expression parser instead of the browser's eval()",
			"No server: everything is calculated on your device",
			"History and settings are saved only in your browser",
		],
		image: "calcwork.webp",
		url: "https://whoisbugsbunny.github.io/JScalculator-ai/",
	},
	{
		title: "maheshpandey.com",
		tags: ["HTML", "CSS", "JS", "Firebase"],
		summary: "Full Stack Portfolio Website of Mahesh Pandey.",
		image: "1f.png",
		url: "https://maheshpandey.com",
	},
	{
		title: "File Manager",
		tags: ["EJS", "CSS", "NodeJS", "MongoDB"],
		summary: "Full Stack File Manager for Global Vidyalay Overseas.",
		image: "4f.png",
	},
	{
		title: "WebIpadPro",
		tags: ["HTML", "CSS", "JS"],
		summary: "Workable UI design Inspired from IPad.",
		image: "3f.png",
		url: "https://webipadpro.netlify.app",
	},
	{
		title: "Delicacy",
		tags: ["Java", "Swing", "MySQL"],
		summary: "Full Stack Desktop Application for Restaurant.",
		image: "5f.png",
		url: "https://github.com/whoisBugsbunny/delicacy",
	},
	{
		title: "Keralaedu",
		tags: ["HTML", "CSS", "JS", "Firebase"],
		summary: "Full Stack Web Development Education Website.",
		image: "2m.png",
		url: "https://keralascholars.netlify.app",
	},
	{
		title: "Code Endeavor",
		tags: ["HTML", "CSS", "JavaScript"],
		summary: "Frontend Development Code Endeavor Website.",
		image: "6f.png",
		url: "https://codeendeavor.com",
	},
	{
		title: "Resume Builder",
		tags: ["HTML", "CSS", "JavaScript", "Firebase"],
		summary: "Resume Builder with Firebase.",
		image: "7f.png",
		url: "https://aeresume.netlify.app",
	},
	{
		title: "Simon Game",
		tags: ["HTML", "CSS", "jQuery", "Firebase"],
		summary: "The classic memory game: repeat the pattern of colours and sounds.",
		image: "simon-game.webp",
		url: "https://thesimongame.web.app",
	},
	{
		title: "aeEncrypt",
		tags: ["HTML", "CSS", "JavaScript"],
		summary: "Encrypt and decrypt text in the browser with your own key.",
		image: "ae-encrypt.webp",
		url: "https://ae-encrypt.netlify.app",
	},
];
