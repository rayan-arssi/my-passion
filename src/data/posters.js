import sorryboxPoster from "../images/posters/sorrybox_poster.webp";
import sushi1Poster from "../images/posters/sushi1_poster.webp";
import sushi2Poster from "../images/posters/sushi2_poster.webp";
import footPoster from "../images/posters/foot_poster.webp";
import iphonePoster from "../images/posters/iphone_post.webp";
import mePoster from "../images/posters/me_post.webp";
import barbiePoster from "../images/posters/barbie_poster.png";
import shiftPoster from "../images/posters/shift_poster.png";
import magazinePoster from "../images/posters/magazine_post.png";
import kouchiPoster from "../images/posters/kouchi_card.png";
import kouchi404 from "../images/posters/kouchi_Poster_404.png";

export const POSTER_CATEGORIES = [
	{ id: "all", label: "ALL" },
	{ id: "poster", label: "POSTER" },
	{ id: "social", label: "SOCIAL MEDIA" },
	{ id: "branding", label: "BRANDING" },
	{ id: "editorial", label: "EDITORIAL" },
	{ id: "uiux", label: "UI / UX" },
];

export const posters = [
	{
		id: "P01",
		tag: "SORRYBOX",
		categories: ["poster", "uiux"],
		image: sorryboxPoster,
		width: 1134,
		height: 1600,
		alt: "Pixel-art app poster for Sorrybox",
	},
	{
		id: "P02",
		tag: "14 FEBRUARY",
		categories: ["poster"],
		image: sushi1Poster,
		width: 632,
		height: 896,
		alt: "Saint-Valentin So Sushi poster",
	},
	{
		id: "P08",
		tag: "IPHONE 16 POST",
		categories: ["social"],
		image: iphonePoster,
		width: 1000,
		height: 1000,
		alt: "iPhone 16 Stay Fresh social post",
	},
	{
		id: "P09",
		tag: "MAGAZINE",
		categories: ["editorial"],
		image: magazinePoster,
		width: 1080,
		height: 1032,
		alt: "Mindly magazine cover",
	},
	{
		id: "P03",
		tag: "SUSHI TIME",
		categories: ["poster"],
		image: sushi2Poster,
		width: 626,
		height: 896,
		alt: "Sushi Time poster",
	},
	{
		id: "P04",
		tag: "MATCHDAY",
		categories: ["poster", "social"],
		image: footPoster,
		width: 1131,
		height: 1600,
		alt: "Matchday football poster",
	},
	{
		id: "P05",
		tag: "ME",
		categories: ["social"],
		image: mePoster,
		width: 1000,
		height: 1000,
		alt: "About me, Rayan Arssi, social post",
	},
	{
		id: "P06",
		tag: "CHIRO",
		categories: ["poster"],
		image: barbiePoster,
		width: 1086,
		height: 1448,
		alt: "Chiro Zomer 2026 summer-camp poster",
	},
	{
		id: "P07",
		tag: "SHIFT",
		categories: ["poster"],
		image: shiftPoster,
		width: 595,
		height: 843,
		alt: "Shift expo poster in purple and lime",
	},
	{
		id: "P10",
		tag: "KOUCHI CARDS",
		categories: ["branding"],
		image: kouchiPoster,
		width: 842,
		height: 596,
		alt: "Kouchi business cards mockup",
	},
	{
		id: "P11",
		tag: "KOUCHI 404",
		categories: ["social", "branding"],
		image: kouchi404,
		width: 1134,
		height: 1600,
		alt: "Kouchi 404, Clients not found, post",
	},
];
