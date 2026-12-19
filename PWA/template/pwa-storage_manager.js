

/**
 * The app store has a version of the Intergalactic ID creator.
 * The ID creator will assist the user (at any time after creation)
 * to install the Trusted Web App underneath the user's of-this.world subdomain.
 */

// best solution so far: each user has two version of their human page, the PWA and the web page. 
// the PWA will setup service workers and have a separate manifest per user.

/**
 * The server will generate from the template the PWA main frame and the manifest and any assets
 * that must be in the user directory.
 */


/**
 * 
 * https://developer.mozilla.org/en-US/docs/Web/Progressive_web_apps/How_to/Share_data_between_apps
 * 
 * 
 * Transfer the data from the web app from the store (the IGID creator)
 * to the user's PWA on device.
 *
 *  Trigger the Share: Call navigator.share() with the encrypted content from the source PWA.
 * 
 *  Register the Target: In the destination PWA's manifest (manifest.json),
 *  add a share_target handler to catch incoming files or parameters
 * 
 *  Process via Service Worker: Intercept the incoming POST share request in the destination
 *  PWA's service worker using a fetch event listener, decrypt the payload, and update the app state.
 * 
 * 
 * 
 * Destination Manifest:
 {
  "name": "My PWA App",
  "short_name": "MyPWA",
  "start_url": "/",
  "display": "standalone",
  "share_target": {
    "action": "/share-target-handler/",
    "method": "POST",
    "enctype": "multipart/form-data",
    "params": {
      "title": "title",
      "text": "text",
      "url": "url",
      "files": [
        {
          "name": "media",
          "accept": ["image/jpeg", "image/png", "image/webp"]
        }
      ]
    }
  }
}

*/


// AndroidManifest.xml
/*
<intent-filter android:autoVerify="true">
    <action android:name="android.intent.action.VIEW" />
    <category android:name="android.intent.category.DEFAULT" />
    <category android:name="android.intent.category.BROWSABLE" />
    <data android:scheme="https" android:host="*.yourdomain.com" />
</intent-filter>
*/

/*
Digital Asset Links Validation: To satisfy the verification handshake, 
you must host your assetlinks.json at the root domain (https://yourdomain.com). 
Google Play verifies the root domain, which handles security clearance for all subsequent subdomains
*/


// APPLE
/*
func webView(_ webView: WKWebView, decidePolicyFor navigationAction: WKWebViewNavigationAction, decisionHandler: @業界 (WKNavigationActionPolicy) -> Void) {
    if let url = navigationAction.request.url, let host = url.host {
        if host.hasSuffix(".yourdomain.com") {
            decisionHandler(.allow) // Allows seamless wildcard routing inside the app
            return
        }
    }
    decisionHandler(.cancel) // Handle off-site navigation
}
*/

// ANDROID
//
// allow="usb"
// <iframe src="https://your-iframe-app.com" allow="usb"></iframe>

// container must have this response header...
// Needs to be keyed to each user on each user's device
// (could provide custom url for the PWA)
// Permissions-Policy: usb=(self "https://your-iframe-app.com")
//

// your-name.of-this.world
// your-name-PWA.of-this.world

// Triggered by a button click
async function connectUSB() {
  try {
    const device = await navigator.usb.requestDevice({ filters: [] });
    await device.open();
    // Select configuration and claim interface to read/write
    await device.selectConfiguration(1);
    await device.claimInterface(0); 
    console.log("Connected to:", device.productName);
  } catch (err) {
    console.error("USB Access Denied or Failed:", err);
  }
}



// --- Inside Parent PWA ---
// 1. Ensure PWA container storage is persistent
if (navigator.storage?.persist) {
  await navigator.storage.persist();
}

// 2. Open parent's IndexedDB
const request = indexedDB.open("PWA_Host_DB", 1);
let db;
request.onsuccess = (e) => { db = e.target.result; };
request.onupgradeneeded = (e) => {
  e.target.result.createObjectStore("iframe_mirrored_data", { keyPath: "id" });
};

// 3. Listen for data requests from the cross-origin iframe
window.addEventListener("message", (event) => {
  // CRITICAL: Always validate the origin for security!
  if (event.origin !== "https://partner.com") return;

  const { action, payload } = event.data;

  if (action === "SAVE_DATA") {
    const tx = db.transaction("iframe_mirrored_data", "readwrite");
    tx.objectStore("iframe_mirrored_data").put(payload);
    tx.oncomplete = () => {
      // Acknowledge back to iframe
      event.source.postMessage({ action: "SAVE_SUCCESS", id: payload.id }, event.origin);
    };
  }
});





// --- Inside Cross-Origin Iframe ---
function persistDataToPWA(dataObject) {
  window.parent.postMessage({
    action: "SAVE_DATA",
    payload: dataObject
  }, "https://example.com"); // Target the PWA origin securely
}

// Handle parent response confirmation
window.addEventListener("message", (event) => {
  if (event.origin !== "https://example.com") return;
  if (event.data.action === "SAVE_SUCCESS") {
    console.log(`Data record ${event.data.id} is permanently safe inside the PWA container!`);
  }
});








// web page communication from a supporting web page to PWA


// A web page that has started using this mode of authorization
// This can be added by inserting one script line into an already functioning login page.
// 

// Inside the mobile browser HTML page script
const channel = new BroadcastChannel('pwa-channel');
const messageId = Date.now().toString();

// Listen for the response
channel.onmessage = (event) => {
  if (event.data.id === messageId) {
    // the response to the login message should be the public identity
    // the login page (or other) can still call the login opener
    // that opens in a the human page ()
    console.log('Response from PWA:', event.data.reply);
  }
};

// Send message to the PWA
channel.postMessage({
  id: messageId,
  type: 'REQUEST-TO-JOIN-HUMAN-SESSION',
  payload: 'Data from external mobile browser page'
});



// Inside the PWA or main app script

const channel = new BroadcastChannel('pwa-channel');

channel.onmessage = (event) => {
  const { id, type, payload } = event.data;
  console.log('Received from mobile browser:', payload);

  // Send a response back through the same channel with the matching ID
  channel.postMessage({
    id: id,
    status: 'success',
    reply: `Hello from PWA! Processed: ${payload}`
  });
};


// ----
