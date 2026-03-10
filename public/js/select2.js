$(document).ready(function () {
  if ($('#country').length) {
    $('#country').select2({
      placeholder: "Search and select country",
      allowClear: true
    });
  }
});