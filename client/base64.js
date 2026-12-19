// MODULE: base64 (windowized)

//$>>	base64ToBytes
function base64ToBytes(str,url_no) {
	let apha = url_no ? "base64" : "base64url"
	// Use the native Uint8Array.fromBase64() method with 'base64url' alphabet
	const utf8Bytes = Uint8Array.fromBase64(str, {
		alphabet: apha
	});

	return utf8Bytes
}

//$>>	bytesToBase64
function bytesToBase64(bytes,url_no) {
    let t_bytes = new Uint8Array(bytes);
    if ( url_no ) {
        let base64str = t_bytes.toBase64();
        return base64str
    } else {
        let base64str = t_bytes.toBase64({
            alphabet: 'base64url', 
            omitPadding: false 
        });
        return base64str
    }
}


//$>>	base64encode
function base64encode(str, encoder = new TextEncoder()) {
	return bytesToBase64(encoder.encode(str));
}

//$>>	base64decode
function base64decode(str, decoder = new TextDecoder()) {
	return decoder.decode(base64ToBytes(str));
}

//
const BASE64_MARKER = ';base64,';
//
/**
 * converts the BLOB stored in a base64 URI string to an array of charcode bytes
 * @param {string} dataURI 
 * @returns {Array}
 */
function convertDataURIToBinary(dataURI) {
  var base64Index = dataURI.indexOf(BASE64_MARKER) + BASE64_MARKER.length;
  var base64 = dataURI.substring(base64Index);
  var raw = window.atob(base64);
  var rawLength = raw.length;
  var array = new Uint8Array(new ArrayBuffer(rawLength));

  for(i = 0; i < rawLength; i++) {
    array[i] = raw.charCodeAt(i);
  }
  return array;
}


/**
 * The blob is a JavaScript's blob represetation.
 * 
 * @param {object} blob 
 * @returns {Promise} -- resolve to a base64 URI
 */
function blobToBase64(blob) {
  return new Promise(resolve => {
    const reader = new FileReader();
    reader.readAsDataURL(blob);
    reader.onloadend = () => {
      resolve(reader.result);
    };
  });
}



//$$EXPORTABLE::
/*
//
bytesToBase64
base64ToBytes
base64encode
base64decode
convertDataURIToBinary
blobToBase64
*/