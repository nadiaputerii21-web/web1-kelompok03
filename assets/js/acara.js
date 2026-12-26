// Interaksi halaman Acara: tombol ringkasan transkrip.
document.addEventListener("DOMContentLoaded", () => {
  const transcript = document.getElementById("video-transcript");
  const video = document.querySelector(".video-frame video");

  if (video && transcript) {
    video.addEventListener("error", () => {
      transcript.dataset.videoStatus = "unavailable";
    });
  }
});
