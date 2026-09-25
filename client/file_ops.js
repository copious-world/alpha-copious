// MODULE: FILE OPS (windowized)

//$>>	get_file_from_file_element
// called in response to a file selection through the system file browser
//
/**
 * the `file_el_id` dom element is expected to be an input element of the 'file' type.
 * 
 * @param {string} file_el_id - DOM element id 
 * @returns {Promise}
 */
function get_file_from_file_element(file_el_id) {
	let p = new Promise((resolve,reject) => {
		let file_el = document.getElementById(file_el_id)
		if ( !file_el ) reject(false)
		file_el.addEventListener('change',(ev) => {
			//
			let file = file_el.files[0]
			let mtype = file.type
			if ( ext_of_file(file.name) === 'json' ) {
				let reader = new FileReader();
				if ( mtype === 'application/json' ) {
					reader.onload = (e) => {
						resolve(e.target.result)
					};
					reader.readAsText(file);
				}
			}
			//
		})
		file_el.click()
	})
	//
	return p
}


//$>>	get_blob_file_from_file_element
// called in response to a file selection through the system file browser
//
/**
 * 
 * the `file_el_id` dom element is expected to be a input element of the 'file' type.
 * 
 * @param {string} file_el_id - DOM element id 
 * @returns {Promise}
 */
function get_blob_file_from_file_element(file_el_id) {
	let p = new Promise((resolve,reject) => {
		let file_el = document.getElementById(file_el_id)
		file_el.addEventListener('change',(ev) => {
			//
			let file = file_el.files[0]
			// let mtype = file.type
            let reader = new FileReader();
            reader.onload = (e) => {
                resolve(e.target.result)
            };
            reader.readAsDataURL(file);
			//
		})
		file_el.click()
	})
	//
	return p
}



//$>>	generic_downloader
/**
 * For downloading files stored in memory duriong browser operations
 * Expects the string 'dataStr' to be a blob description with mime-type prefix.
 * Uses the prefix to create a file extension.
 * 
 * Uses the download link (an ID of an anchor element) to make the browser present the file operations to the user
 * with the blob as the data to be stored.
 * 
 * @param {string} dataStr 
 * @returns {boolean}
 */

const DEFAULT_DOWNLOAD_LINK = "identity-download-link"

function generic_downloader(dataStr,down_link_element = DEFAULT_DOWNLOAD_LINK) {
	let downloadlink = document.getElementById(down_link_element)
	if ( !(downloadlink) ) return false
	try {
		let mime_type = dataStr.substring(dataStr.indexOf(":")+1, dataStr.indexOf(";"))
		//
		let ext = mime_type.split('/')[1]
		//
		downloadlink.setAttribute("href",     dataStr     );
		downloadlink.setAttribute("download", (`untitled.${ext}`) );
		downloadlink.click();
	} catch (e) {}
	return true
}


/**
 * 
 * Works on one item of a list of files returned by the interface
 * 
 * @param {Array} files 
 * @returns {Promise} -- resolves to false or a tripple file name,file object,BLOB
*/
function drop_one(file) {
        if ( !file ) {
            throw new Error("drop-one: no file passed")
        }
	let p = new Promise((resolve,reject) => {
		var reader = new FileReader();
		let fname = file.name
		reader.onload = (e) => {
			let blob64 = e.target.result
			resolve([fname,file,blob64])
		};
		reader.readAsDataURL(file)
	})
	return p
}


/**
 * 
 * Works a list of files returned by the interface
 * 
 * @param {Array} files 
 * @returns {Promise} -- resolves to false or a list of tripples file name,file object,BLOB
*/
function drop(files) {
	//
	let promises = [];
	//
	[...files].forEach(async file_proper => {
		promises.push(drop_one(file_proper))
	});
	//
	return Promise.all(promises)
}


let file_types = {
    "audio" : g_audio_files,
    "image" : g_image_files,
    "video" : g_video_files,
    "text" : g_text_files,
    "code" : g_code_files
}

window._x_file_types = file_types


function convert_text(blob) {

    let p = new Promise((resolve,reject) => {
        try {
            var reader = new FileReader();
            reader.onload = (ev) => {
                resolve(ev.target.result)
            };
            reader.readAsText(blob);        
        } catch (e) {
            reject(e)
        }
    })

    return p
}


//$$EXPORTABLE::
/*
get_file_from_file_element
get_blob_file_from_file_element
generic_downloader
drop
convert_text
*/
