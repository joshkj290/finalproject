// Tune In - accessible music player
// The <audio> element is the "source of truth": buttons tell it what to do,
// and the page only updates when the audio fires an event (play, pause, timeupdate...).

var tracks = [
	{
		title: "Boredom",
		artist: "Tyler, The Creator",
		src: "audio/track4.mp3",
		cover: "images/cover-flower-boy.jpg",
		alt: "Flower Boy album cover: Tyler, The Creator seen from behind in a sunflower field with giant bees under an orange sky",
		lyricsFile: "lyrics/boredom.txt",
		lyricsLink: "https://genius.com/search?q=Boredom+Tyler%2C+The+Creator",
		colors: { bg: "#C86C09", accent: "#F6E7B4" }
	},
	{
		title: "BAILE INoLVIDABLE",
		artist: "Bad Bunny",
		src: "audio/baileinolvidable.mp3",
		cover: "images/cover-baile.jpg",
		alt: "DeBI TiRAR MaS FOToS album cover: two white plastic chairs sitting on grass in front of banana trees",
		lyricsFile: "lyrics/baile-inolvidable.txt",
		lyricsLink: "https://genius.com/search?q=BAILE+INoLVIDABLE+Bad+Bunny",
		colors: { bg: "#FCDCBB", accent: "#086E19" }
	},
	{
		title: "Oh Yeah",
		artist: "Steve Lacy",
		src: "audio/track3.mp3",
		cover: "images/cover-oh-yeah.jpg",
		alt: "Oh Yeah cover: close-up of Steve Lacy looking down, framed by a pink circle",
		lyricsFile: "lyrics/oh-yeah.txt",
		lyricsLink: "https://genius.com/search?q=Oh+Yeah+Steve+Lacy",
		colors: { bg: "#14121F", accent: "#FF009C" }
	},
	{
		title: "I Can't Help It",
		artist: "Michael Jackson",
		src: "audio/track1.mp3",
		cover: "images/cover-off-the-wall.jpg",
		alt: "Off the Wall album cover: Michael Jackson smiling in a tuxedo in front of a brick wall",
		lyricsFile: "lyrics/i-cant-help-it.txt",
		lyricsLink: "https://genius.com/search?q=I+Can%27t+Help+It+Michael+Jackson",
		colors: { bg: "#C8A27A", accent: "#4A2C1A" }
	},
	{
		title: "What's the Use?",
		artist: "Mac Miller",
		src: "audio/track2.mp3",
		cover: "images/cover-swimming.jpg",
		alt: "Swimming album cover: Mac Miller in a pink suit sitting barefoot at the bottom of a tall dark box with an airplane window",
		lyricsFile: "lyrics/whats-the-use.txt",
		lyricsLink: "https://genius.com/search?q=What%27s+the+Use%3F+Mac+Miller",
		colors: { bg: "#FFFFFF", accent: "#B85F83" }
	},
	{
		title: "X-Wing (Cold Blooded Soul Version)",
		artist: "Denzel Curry",
		src: "audio/x-wing.mp3",
		cover: "images/cover-melt-my-eyez.jpg",
		alt: "Melt My Eyez See Your Future extended edition cover: dark blue silhouette of Denzel Curry lighting a cigarette, next to an orange strip of Japanese text",
		lyricsFile: "lyrics/x-wing.txt",
		lyricsLink: "https://genius.com/search?q=X-Wing+Denzel+Curry",
		colors: { bg: "#081764", accent: "#F79F25" }
	},
	{
		title: "FEAR.",
		artist: "Kendrick Lamar",
		src: "audio/fear.mp3",
		cover: "images/cover-damn.jpg",
		alt: "DAMN. album cover: Kendrick Lamar in a white t-shirt looking down in front of a red brick wall, with DAMN. in large red letters",
		lyricsFile: "lyrics/fear.txt",
		lyricsLink: "https://genius.com/search?q=FEAR.+Kendrick+Lamar",
		colors: { bg: "#7B4352", accent: "#E80E10" }
	},
	{
		title: "LVL",
		artist: "A$AP Rocky",
		src: "audio/lvl.mp3",
		cover: "images/cover-long-live-asap.jpg",
		alt: "Long.Live.A$AP album cover: black-and-white glitchy photo of A$AP Rocky looking down, wrapped in an American flag",
		lyricsFile: "lyrics/lvl.txt",
		lyricsLink: "https://genius.com/search?q=LVL+ASAP+Rocky",
		colors: { bg: "#1A1A18", accent: "#979797" }
	}
];

var audio = document.querySelector("#audio");
var playButton = document.querySelector("#play");
var prevButton = document.querySelector("#prev");
var nextButton = document.querySelector("#next");
var seek = document.querySelector("#seek");
var currentTimeText = document.querySelector("#current-time");
var durationText = document.querySelector("#duration");
var muteButton = document.querySelector("#mute");
var volume = document.querySelector("#volume");
var volumeText = document.querySelector("#volume-text");
var lyricsToggle = document.querySelector("#lyrics-toggle");
var lyricsPanel = document.querySelector("#lyrics");
var lyricsText = document.querySelector("#lyrics-text");
var lyricsLink = document.querySelector("#lyrics-link");
var playlist = document.querySelector("#playlist");
var announcer = document.querySelector("#announcer");
var errorMessage = document.querySelector("#error-message");

var currentIndex = 0;


// ---------- helpers ----------

// 92 -> "1:32" (what you see)
function formatTime(seconds) {
	if (isNaN(seconds)) {
		seconds = 0;
	}
	seconds = Math.floor(seconds);
	var mins = Math.floor(seconds / 60);
	var secs = seconds % 60;
	if (secs < 10) {
		secs = "0" + secs;
	}
	return mins + ":" + secs;
}

// 92 -> "1 minute 32 seconds" (what a screen reader says)
function spokenTime(seconds) {
	if (isNaN(seconds)) {
		seconds = 0;
	}
	seconds = Math.floor(seconds);
	var mins = Math.floor(seconds / 60);
	var secs = seconds % 60;
	var text = "";
	if (mins > 0) {
		text = mins + (mins === 1 ? " minute " : " minutes ");
	}
	text += secs + (secs === 1 ? " second" : " seconds");
	return text;
}

// say something out loud to screen reader users
function announce(message) {
	announcer.textContent = "";
	setTimeout(function() {
		announcer.textContent = message;
	}, 100);
}

function updateSeekText() {
	seek.setAttribute("aria-valuetext", spokenTime(audio.currentTime) + " of " + spokenTime(audio.duration));
	currentTimeText.textContent = formatTime(audio.currentTime);
}

function updateVolumeText() {
	var percent = Math.round(audio.volume * 100);
	volume.value = percent;
	volume.setAttribute("aria-valuetext", percent + " percent");
	volumeText.textContent = percent + "%";
}


// ---------- lyrics ----------
// each song's lyrics live in their own text file in the lyrics/ folder

function loadLyrics(index) {
	var track = tracks[index];
	lyricsText.textContent = "Loading lyrics...";

	fetch(track.lyricsFile)
		.then(function(response) {
			if (!response.ok) {
				throw new Error("Lyrics file not found");
			}
			return response.text();
		})
		.then(function(text) {
			// the song may have changed while the file was loading
			if (index !== currentIndex) {
				return;
			}
			if (text.trim() === "") {
				lyricsText.textContent = "No lyrics added yet.";
			} else {
				lyricsText.textContent = text.trim();
			}
		})
		.catch(function() {
			if (index === currentIndex) {
				lyricsText.textContent = "Lyrics couldn't be loaded.";
			}
		});
}


// ---------- build the playlist ----------

function buildPlaylist() {
	for (var i = 0; i < tracks.length; i++) {
		var item = document.createElement("li");
		var button = document.createElement("button");
		button.textContent = tracks[i].title + " - " + tracks[i].artist;
		button.dataset.index = i;
		button.addEventListener("click", function() {
			loadTrack(Number(this.dataset.index), true);
		});
		item.appendChild(button);
		playlist.appendChild(item);
	}
}


// ---------- load a track ----------

function loadTrack(index, autoplay) {
	// wrap around: after the last song comes the first one
	currentIndex = (index + tracks.length) % tracks.length;
	var track = tracks[currentIndex];

	audio.src = track.src;
	document.querySelector("#cover").src = track.cover;
	document.querySelector("#cover").alt = track.alt;
	document.querySelector("#track-title").textContent = track.title;
	document.querySelector("#track-artist").textContent = track.artist;
	document.querySelector("#track-count").textContent = "Track " + (currentIndex + 1) + " of " + tracks.length;
	loadLyrics(currentIndex);
	applySongColors();
	lyricsLink.href = track.lyricsLink;
	lyricsLink.textContent = "Read the lyrics to " + track.title + " on Genius";
	errorMessage.textContent = "";

	seek.value = 0;
	currentTimeText.textContent = "0:00";
	durationText.textContent = "0:00";

	// mark which playlist button is playing
	var buttons = playlist.querySelectorAll("button");
	for (var i = 0; i < buttons.length; i++) {
		if (i === currentIndex) {
			buttons[i].setAttribute("aria-current", "true");
		} else {
			buttons[i].removeAttribute("aria-current");
		}
	}

	if (autoplay) {
		audio.play();
		announce("Now playing: " + track.title + " by " + track.artist);
	}
	console.log("Loaded track " + (currentIndex + 1));
}


// ---------- buttons tell the audio what to do ----------

function togglePlay() {
	if (audio.paused) {
		audio.play();
	} else {
		audio.pause();
	}
}

function toggleMute() {
	audio.muted = !audio.muted;
}

function changeVolume(amount) {
	var newVolume = audio.volume + amount;
	if (newVolume > 1) newVolume = 1;
	if (newVolume < 0) newVolume = 0;
	audio.volume = newVolume;
	if (audio.muted && amount > 0) {
		audio.muted = false;
	}
	announce("Volume " + Math.round(audio.volume * 100) + " percent");
}

function skip(seconds) {
	if (isNaN(audio.duration)) {
		return;
	}
	var newTime = audio.currentTime + seconds;
	if (newTime < 0) newTime = 0;
	if (newTime > audio.duration) newTime = audio.duration;
	audio.currentTime = newTime;
	announce(spokenTime(newTime) + " of " + spokenTime(audio.duration));
}

function toggleLyrics() {
	var isOpen = lyricsToggle.getAttribute("aria-expanded") === "true";
	if (isOpen) {
		lyricsPanel.hidden = true;
		lyricsToggle.setAttribute("aria-expanded", "false");
		lyricsToggle.textContent = "Show lyrics / transcript";
	} else {
		lyricsPanel.hidden = false;
		lyricsToggle.setAttribute("aria-expanded", "true");
		lyricsToggle.textContent = "Hide lyrics / transcript";
	}
}

playButton.addEventListener("click", togglePlay);

prevButton.addEventListener("click", function() {
	// like most players: if you're a few seconds in, go back to the start first
	if (audio.currentTime > 3) {
		audio.currentTime = 0;
	} else {
		loadTrack(currentIndex - 1, true);
	}
});

nextButton.addEventListener("click", function() {
	loadTrack(currentIndex + 1, true);
});

muteButton.addEventListener("click", toggleMute);

seek.addEventListener("input", function() {
	audio.currentTime = seek.value;
	updateSeekText();
});

volume.addEventListener("input", function() {
	audio.volume = volume.value / 100;
	if (audio.muted && audio.volume > 0) {
		audio.muted = false;
	}
});

lyricsToggle.addEventListener("click", toggleLyrics);


// ---------- the page reacts to the audio ----------

audio.addEventListener("play", function() {
	playButton.textContent = "Pause";
});

audio.addEventListener("pause", function() {
	playButton.textContent = "Play";
});

audio.addEventListener("loadedmetadata", function() {
	seek.max = Math.floor(audio.duration);
	durationText.textContent = formatTime(audio.duration);
	updateSeekText();
});

audio.addEventListener("timeupdate", function() {
	seek.value = Math.floor(audio.currentTime);
	updateSeekText();
});

audio.addEventListener("volumechange", function() {
	updateVolumeText();
	if (audio.muted) {
		muteButton.setAttribute("aria-pressed", "true");
		muteButton.textContent = "Unmute";
	} else {
		muteButton.setAttribute("aria-pressed", "false");
		muteButton.textContent = "Mute";
	}
});

audio.addEventListener("ended", function() {
	if (currentIndex === tracks.length - 1) {
		// stop at the end of the playlist instead of looping forever
		loadTrack(0, false);
		announce("End of playlist");
	} else {
		loadTrack(currentIndex + 1, true);
	}
});

audio.addEventListener("error", function() {
	errorMessage.textContent = "Sorry, " + tracks[currentIndex].title + " could not be loaded.";
});


// ---------- keyboard shortcuts ----------

document.addEventListener("keydown", function(event) {
	// don't fight with browser shortcuts like Cmd+R
	if (event.metaKey || event.ctrlKey || event.altKey) {
		return;
	}

	// no player shortcuts while the menu or big cover is open
	if (document.querySelector("dialog[open]")) {
		return;
	}

	var tag = event.target.tagName;
	var key = event.key;

	// buttons already use Space/Enter, and sliders already use the arrow keys
	if (tag === "BUTTON" && (key === " " || key === "Enter")) {
		return;
	}
	if (tag === "INPUT" && key.indexOf("Arrow") === 0) {
		return;
	}

	if (key === " " || key === "k" || key === "K") {
		event.preventDefault(); // stop Space from scrolling the page
		togglePlay();
	} else if (key === "ArrowRight") {
		event.preventDefault();
		skip(5);
	} else if (key === "ArrowLeft") {
		event.preventDefault();
		skip(-5);
	} else if (key === "ArrowUp") {
		event.preventDefault();
		changeVolume(0.1);
	} else if (key === "ArrowDown") {
		event.preventDefault();
		changeVolume(-0.1);
	} else if (key === "m" || key === "M") {
		toggleMute();
		announce(audio.muted ? "Muted" : "Unmuted");
	} else if (key === "n" || key === "N") {
		loadTrack(currentIndex + 1, true);
	} else if (key === "p" || key === "P") {
		loadTrack(currentIndex - 1, true);
	} else if (key === "l" || key === "L") {
		toggleLyrics();
	}
});


// ---------- song colors setting ----------
// when it's on, the page takes its colors from the song that's playing.
// text color (black or white) is picked by measuring contrast, so it's always readable.

var songColorsToggle = document.querySelector("#song-colors-toggle");
var songColorsOn = false;
try {
	songColorsOn = localStorage.getItem("songColors") === "on";
} catch (e) {}

// how bright a color is, using the WCAG formula
function luminance(hex) {
	var rgb = [1, 3, 5].map(function(i) {
		var c = parseInt(hex.substr(i, 2), 16) / 255;
		return c <= 0.03928 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4);
	});
	return 0.2126 * rgb[0] + 0.7152 * rgb[1] + 0.0722 * rgb[2];
}

// WCAG contrast ratio between two colors (1 to 21)
function contrast(hexA, hexB) {
	var a = luminance(hexA);
	var b = luminance(hexB);
	return (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05);
}

// black or white, whichever is easier to read on this background
function readableText(bg) {
	return contrast(bg, "#111111") >= contrast(bg, "#FFFFFF") ? "#111111" : "#FFFFFF";
}

// blend a color toward another one (amount 0 to 1)
function mix(hexA, hexB, amount) {
	var out = "#";
	for (var i = 1; i < 7; i += 2) {
		var a = parseInt(hexA.substr(i, 2), 16);
		var b = parseInt(hexB.substr(i, 2), 16);
		var v = Math.round(a + (b - a) * amount).toString(16);
		out += v.length === 1 ? "0" + v : v;
	}
	return out;
}

var colorVariables = ["--bg", "--text", "--accent", "--header-text", "--accent-line", "--line", "--focus", "--error", "--button-bg"];

function applySongColors() {
	var root = document.documentElement;

	if (!songColorsOn) {
		// go back to the normal cream/orange (or dark mode) colors from the CSS
		colorVariables.forEach(function(name) {
			root.style.removeProperty(name);
		});
		root.style.removeProperty("color-scheme");
		return;
	}

	var bg = tracks[currentIndex].colors.bg;
	var accent = tracks[currentIndex].colors.accent;
	var text = readableText(bg);

	// borders and sliders need 3:1 contrast with the background (WCAG 1.4.11).
	// if the song's accent is too close to the background, use the text color instead.
	var line = contrast(accent, bg) >= 3 ? accent : text;

	root.style.setProperty("--bg", bg);
	root.style.setProperty("--text", text);
	root.style.setProperty("--accent", accent);
	root.style.setProperty("--header-text", readableText(accent));
	root.style.setProperty("--accent-line", line);
	root.style.setProperty("--line", text);
	root.style.setProperty("--focus", text);
	root.style.setProperty("--error", text);
	root.style.setProperty("--button-bg", mix(bg, text === "#111111" ? "#FFFFFF" : "#000000", 0.35));
	root.style.setProperty("color-scheme", text === "#111111" ? "light" : "dark");
}

function showSongColors() {
	songColorsToggle.setAttribute("aria-pressed", songColorsOn ? "true" : "false");
	// song colors replace dark mode while they're on
	themeToggle.disabled = songColorsOn;
}

songColorsToggle.addEventListener("click", function() {
	songColorsOn = !songColorsOn;
	try {
		localStorage.setItem("songColors", songColorsOn ? "on" : "off");
	} catch (e) {}
	applySongColors();
	showSongColors();
	announce(songColorsOn ? "Song colors on. Dark mode is paused." : "Song colors off");
});


// ---------- dark mode setting ----------

var themeToggle = document.querySelector("#theme-toggle");

function showTheme() {
	var isDark = document.documentElement.dataset.theme === "dark";
	themeToggle.setAttribute("aria-pressed", isDark ? "true" : "false");
}

themeToggle.addEventListener("click", function() {
	var isDark = document.documentElement.dataset.theme === "dark";
	var newTheme = isDark ? "light" : "dark";
	document.documentElement.dataset.theme = newTheme;
	try {
		localStorage.setItem("theme", newTheme); // remember it next visit
	} catch (e) {}
	showTheme();
	announce(newTheme === "dark" ? "Dark mode on" : "Dark mode off");
});

showTheme();
showSongColors();


// ---------- side menu + big album cover ----------
// both use <dialog>: showModal() keeps focus inside, Esc closes it,
// and focus goes back to the button that opened it

var sideMenu = document.querySelector("#side-menu");
var coverDialog = document.querySelector("#cover-dialog");

document.querySelector("#menu-button").addEventListener("click", function() {
	sideMenu.showModal();
});

document.querySelector("#cover-button").addEventListener("click", function() {
	var track = tracks[currentIndex];
	document.querySelector("#big-cover").src = track.cover;
	document.querySelector("#big-cover").alt = track.alt;
	document.querySelector("#big-cover-caption").textContent = track.title + " by " + track.artist;
	coverDialog.showModal();
});

// every "Close" button closes the dialog named in its data-close
var closeButtons = document.querySelectorAll("[data-close]");
for (var i = 0; i < closeButtons.length; i++) {
	closeButtons[i].addEventListener("click", function() {
		document.getElementById(this.dataset.close).close();
	});
}

// clicking the blurred area outside closes it
// (the click lands on the <dialog> itself only when it's outside the content)
[sideMenu, coverDialog].forEach(function(dialog) {
	dialog.addEventListener("click", function(event) {
		if (event.target === dialog) {
			dialog.close();
		}
	});
});


// ---------- start ----------

window.addEventListener("load", function() {
	audio.volume = volume.value / 100;
	buildPlaylist();
	loadTrack(0, false);
	console.log("Tune In is ready");
});
