(function () {
  const textarea = document.getElementById("content");
  if (!textarea) return;

  const form = textarea.closest("form");
  if (!form) return;

  var easyMDE = new EasyMDE({
    element: textarea,
    spellChecker: false,
    autoDownloadFontAwesome: false,
    placeholder: "支持 Markdown 语法，可拖入或粘贴图片...",
    uploadImage: true,
    imageUploadFunction: uploadImage,
    toolbar: [
      "bold", "italic", "heading", "|",
      "quote", "unordered-list", "ordered-list", "|",
      "link", "image", "|",
      "code", "horizontal-rule", "|",
      "preview", "side-by-side", "fullscreen", "|",
      "guide"
    ],
    sideBySideFullscreen: false,
    status: ["lines", "words", "cursor"],
    minHeight: "420px",
    maxHeight: "900px",
  });

  form.addEventListener("submit", function () {
    textarea.value = easyMDE.value();
  });

  // Drop overlay
  var cm = easyMDE.codemirror;
  var cmEl = cm.getWrapperElement();

  var dropOverlay = document.createElement("div");
  dropOverlay.className = "drop-overlay";
  dropOverlay.innerHTML =
    '<div class="drop-overlay-inner">' +
    '<svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5">' +
    '<rect x="3" y="3" width="18" height="18" rx="2"/><circle cx="8.5" cy="8.5" r="1.5"/>' +
    '<polyline points="21 15 16 10 5 21"/></svg>' +
    '<span>松开以插入图片</span></div>';
  cmEl.parentElement.style.position = "relative";
  cmEl.parentElement.appendChild(dropOverlay);

  cmEl.addEventListener("dragover", function (e) {
    e.preventDefault();
    e.stopPropagation();
    dropOverlay.classList.add("active");
  });

  cmEl.addEventListener("dragleave", function (e) {
    e.preventDefault();
    e.stopPropagation();
    dropOverlay.classList.remove("active");
  });

  dropOverlay.addEventListener("dragover", function (e) {
    e.preventDefault();
    dropOverlay.classList.add("active");
  });

  dropOverlay.addEventListener("dragleave", function () {
    dropOverlay.classList.remove("active");
  });

  dropOverlay.addEventListener("drop", function (e) {
    e.preventDefault();
    dropOverlay.classList.remove("active");
    handleFiles(e.dataTransfer && e.dataTransfer.files);
  });

  cmEl.addEventListener("drop", function (e) {
    e.preventDefault();
    e.stopPropagation();
    dropOverlay.classList.remove("active");
    handleFiles(e.dataTransfer && e.dataTransfer.files);
  });

  // Paste image
  cmEl.addEventListener("paste", function (e) {
    var items = e.clipboardData && e.clipboardData.items;
    if (!items) return;
    var handled = false;
    for (var i = 0; i < items.length; i++) {
      var item = items[i];
      if (item.type.indexOf("image/") !== 0) continue;
      e.preventDefault();
      handled = true;
      var file = item.getAsFile();
      if (file) handleFile(file);
    }
  });

  function handleFiles(files) {
    if (!files || !files.length) return;
    for (var i = 0; i < files.length; i++) {
      if (files[i].type.indexOf("image/") === 0) {
        handleFile(files[i]);
      }
    }
  }

  function handleFile(file) {
    uploadImage(
      file,
      function (url) {
        var doc = cm.getDoc();
        var pos = doc.getCursor();
        doc.replaceRange("\n![" + file.name + "](" + url + ")\n", pos);
      },
      function () {}
    );
  }

  function uploadImage(file, onSuccess, onError) {
    var fd = new FormData();
    fd.append("file", file);
    fetch("/api/admin/images/upload", { method: "POST", body: fd })
      .then(function (res) { return res.json(); })
      .then(function (data) {
        if (data.ok) {
          onSuccess(data.url);
        } else {
          onError(data.error ? data.error.message : "上传失败");
        }
      })
      .catch(function () {
        onError("网络错误");
      });
  }
})();
