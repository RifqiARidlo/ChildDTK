/** Kunci sessionStorage animasi intro beranda (D-039). */
export const INTRO_KEY = "sapatumbuh:intro";

/** Dijalankan di <head>: bila intro sudah tampil di sesi ini, sembunyikan sebelum halaman tergambar. */
export const INTRO_SKIP_SCRIPT = `try{if(sessionStorage.getItem("${INTRO_KEY}"))document.documentElement.dataset.intro="skip"}catch(e){}`;
