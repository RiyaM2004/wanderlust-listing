document.addEventListener("DOMContentLoaded", () => {
  const mapDiv = document.getElementById("map");
  if (!mapDiv) return;

  const lat = parseFloat(mapDiv.dataset.lat);
  const lng = parseFloat(mapDiv.dataset.lng);
  const title = mapDiv.dataset.title;
  const location = mapDiv.dataset.location;

  const map = L.map("map").setView([lat, lng], 13); 

  // Map tiles
  L.tileLayer(
    "https://api.maptiler.com/maps/streets-v2/256/{z}/{x}/{y}.png?key=hChOZ0ozvEabBCXMrFSG",
    {
      attribution: "&copy; OpenStreetMap &copy; MapTiler",
      minZoom: 11,
      detectRetina: true
    }
  ).addTo(map);

  // Default red marker
  const redIcon = L.icon({
    iconUrl: "https://raw.githubusercontent.com/pointhi/leaflet-color-markers/master/img/marker-icon-red.png",
    shadowUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png",
    iconSize: [25, 41],
    iconAnchor: [12, 41],
    popupAnchor: [1, -34],
    shadowSize: [41, 41]
  });

  const marker = L.marker([lat, lng], { icon: redIcon }).addTo(map);

  // Transparent red circle around marker
  const circle = L.circle([lat, lng], {
    fillColor: 'red', 
    fillOpacity: 0.2,
    radius: 500,
    stroke: false 
  }).addTo(map);

  // Hover icon (red circle with white home)
  const homeIconHtml = `
    <div style="
      background:red;
      border-radius:50%;
      width:30px;
      height:30px;
      display:flex;
      justify-content:center;
      align-items:center;
      border:2px solid white;
      color:white;
      font-size:16px;
    ">
      <i class="fas fa-home"></i>
    </div>
  `;

  const homeIcon = L.divIcon({
    html: homeIconHtml,
    className: "",
    iconSize: [30, 30],
    iconAnchor: [15, 15]
  });

  marker.on("mouseover", function () {
    this.setIcon(homeIcon);
    this.openPopup();
  });

  marker.on("mouseout", function () {
    this.setIcon(redIcon);
    this.closePopup();
  });

  // Popup
  marker.bindPopup(`
    <div style="margin-top:5px;">
      <h4>${title}</h4>
      <p>Exact location will be provided after booking</p>
    </div>
  `);

});
