// To add a project, copy a block and put its screenshot in /images/projects/.
//   title, summary   always needed
//   tags             what it is coded in
//   architecture     the design ideas behind it, as short points
//   ai, team         true to show the "Built with AI" or "Team project" badge
//   image            leave out if there is no screenshot yet
//   url              leave out for a private project
export const projects = [
	{
		title: "TTRated",
		ai: true,
		team: true,
		summary: "Collects the exchange rates six Indian banks publish and keeps their history.",
		architecture: [
			"Three separate parts: a worker collects, an API serves, a website shows",
			"A bank changing its page can break one parser, never the website",
			"Original files are kept in R2, the rates read from them in Postgres",
			"Every rate leads back to the bank's own document; gaps are never guessed",
		],
		image: "ttrated.webp",
		url: "https://ttrated.netlify.app",
	},
	{
		title: "Echonomy",
		ai: true,
		summary: "World economy simulator: switch on a shock, such as an oil shortage, and see who gains and who loses.",
		architecture: [
			"The economy is a graph: 164 industries joined by 1,571 dependencies",
			"The simulation runs in the background of your browser, so the map stays smooth",
			"AI only suggests changes: they are checked, then you approve them",
			"Tested against 13 real events, with the misses shown too",
		],
		image: "echonomy.webp",
		url: "https://ae-echonomy.netlify.app",
	},
	{
		title: "One For All",
		ai: true,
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
		url: "https://whoisbugsbunny.github.io/codeEndeavor/",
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

// Small cards under "Others" at the bottom: projects generated with AI. Keep the summary short.
export const otherProjects = [
	{
		title: "Calcwork",
		ai: true,
		summary: "Everyday, scientific and programming calculator with its own expression parser.",
		image: "calcwork.webp",
		url: "https://whoisbugsbunny.github.io/JScalculator-ai/",
	},
	{
		title: "Kanwal Sagoo",
		ai: true,
		summary: "Cinematic portfolio with big type and black and white photography.",
		image: "kanwal-sagoo.webp",
		url: "https://kanwalsagoo.netlify.app",
	},
];
