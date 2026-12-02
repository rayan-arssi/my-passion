export const TOOLBOX = [
	{
		name: "Figma",
		category: "Design",
		color: "orange",
		description:
			"Designing interfaces and prototyping flows before a line of code.",
	},
	{
		name: "Photoshop",
		category: "Design",
		color: "orange",
		description: "Image compositing, poster design and visual exploration.",
	},
	{
		name: "Illustrator",
		category: "Design",
		color: "orange",
		description: "Logos, icons, vector illustrations and brand assets.",
	},
	{
		name: "InDesign",
		category: "Design",
		color: "orange",
		description:
			"Layouting magazines, posters and long-form print pieces with precision.",
	},
	{
		name: "Adobe XD",
		category: "Design",
		color: "orange",
		description:
			"Wireframing and prototyping app flows and interactive concepts.",
	},
	{
		name: "HTML",
		category: "Frontend",
		color: "lime",
		description: "Clean, semantic structure, the skeleton of every site.",
	},
	{
		name: "CSS",
		category: "Frontend",
		color: "lime",
		description: "Layout, motion and design systems making it look right.",
	},
	{
		name: "JavaScript",
		category: "Frontend",
		color: "lime",
		description: "The language behind every interactive experience I build.",
	},
	{
		name: "React",
		category: "Frontend",
		color: "lime",
		description:
			"Building interactive UI with components, state and smooth animation.",
	},
	{
		name: "Vue",
		category: "Frontend",
		color: "lime",
		description: "An alternative frontend stack for lighter, structured apps.",
	},
	{
		name: "Tailwind",
		category: "Frontend",
		color: "lime",
		description:
			"Rapidly crafting responsive and modern user interfaces with utility-first styling.",
	},
	{
		name: "GSAP",
		category: "Frontend",
		color: "lime",
		description:
			"Building smooth, high-performance animations and motion effects.",
	},
	{
		name: "Node.js",
		category: "Backend",
		color: "blue",
		description: "Server-side logic and tooling for web applications.",
	},
	{
		name: "MongoDB",
		category: "Backend",
		color: "blue",
		description: "Flexible document databases for app data.",
	},
	{
		name: "Supabase",
		category: "Backend",
		color: "blue",
		description: "Open-source backend: auth, database and storage.",
	},
	{
		name: "3D / Maya",
		category: "3D",
		color: "orange",
		description: "3D modelling and rendering for visuals and creative tech.",
	},
	{
		name: "Three.js",
		category: "3D",
		color: "orange",
		description:
			"Creating interactive 3D experiences and animations on the web.",
	},
	{
		name: "Vite.js",
		category: "Tooling",
		color: "ink",
		description:
			"Fast development and optimized builds for modern web applications.",
	},
	{
		name: "Webpack",
		category: "Tooling",
		color: "ink",
		description:
			"Bundling and optimizing assets for scalable and efficient web projects.",
	},
	{
		name: "GitHub",
		category: "Tooling",
		color: "ink",
		description: "Version control, collaboration and shipping code.",
	},
];

export const TOOL_CATEGORIES = TOOLBOX.reduce((categories, tool) => {
	let category = categories.find((item) => item.name === tool.category);

	if (!category) {
		category = { name: tool.category, tools: [] };
		categories.push(category);
	}

	category.tools.push(tool);
	return categories;
}, []).map((category, index) => ({
	...category,
	number: String(index + 1).padStart(2, "0"),
}));

export const TOOL_COUNT = TOOLBOX.length;
