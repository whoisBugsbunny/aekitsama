// The sign-in window and the "Sign in / Sign out" button.

import { isConfigured, isSignedIn, signIn, signOut } from "./api.js";

const button = document.getElementById("account-button");
const dialog = document.getElementById("sign-in");
const form = document.getElementById("sign-in-form");
const errorText = document.getElementById("sign-in-error");

let signedIn = false;

function setSignedIn(value) {
	signedIn = value;
	button.textContent = value ? "Sign out" : "Sign in";
}

/** Shows the window and resolves to true after signing in, or false if it was closed. */
function askToSignIn() {
	errorText.textContent = "";
	form.reset();
	dialog.returnValue = "";
	dialog.showModal();
	return new Promise((resolve) => {
		dialog.addEventListener("close", () => resolve(dialog.returnValue === "done"), { once: true });
	});
}

/** onChange(signedIn) runs after every sign in or sign out. */
export async function startSignIn(onChange) {
	if (!isConfigured) return { requireSignIn: async () => false };

	form.addEventListener("submit", async (event) => {
		event.preventDefault();
		const submit = form.querySelector("[type=submit]");
		submit.disabled = true;
		errorText.textContent = "";
		try {
			await signIn(form.email.value.trim(), form.password.value);
			setSignedIn(true);
			dialog.close("done");
			await onChange(true);
		} catch (error) {
			errorText.textContent = error.message;
		}
		submit.disabled = false;
	});
	document.getElementById("sign-in-cancel").addEventListener("click", () => dialog.close());

	button.addEventListener("click", async () => {
		if (!signedIn) {
			await askToSignIn();
			return;
		}
		await signOut();
		setSignedIn(false);
		await onChange(false);
	});

	setSignedIn(await isSignedIn().catch(() => false));
	button.classList.remove("hidden");
	return { requireSignIn: async () => signedIn || askToSignIn(), signedIn };
}
