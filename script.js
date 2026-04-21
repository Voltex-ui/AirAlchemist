const channelId = "3352139";
const urlLatest = `https://api.thingspeak.com/channels/${channelId}/feeds/last.json`;
const urlHistory = `https://api.thingspeak.com/channels/${channelId}/feeds.json?results=20`;

let chart;

async function loadData() {
  const res = await fetch(urlLatest);
  const data = await res.json();

  document.getElementById("temp").textContent = data.field1 ?? "--";
  document.getElementById("hum").textContent = data.field2 ?? "--";
  document.getElementById("pres").textContent = data.field3 ?? "--";
  document.getElementById("gas").textContent = data.field4 ?? "--";
  document.getElementById("aqi").textContent = data.field5 ?? "--";
  document.getElementById("voc").textContent = data.field6 ?? "--";
}

async function loadHistory() {
  const res = await fetch(urlHistory);
  const data = await res.json();

  const feeds = data.feeds || [];

  const table = document.getElementById("tableBody");
  table.innerHTML = "";

  feeds.slice().reverse().forEach(f => {
    table.innerHTML += `
      <tr>
        <td>${new Date(f.created_at).toLocaleTimeString()}</td>
        <td>${f.field1 ?? "--"}</td>
        <td>${f.field2 ?? "--"}</td>
        <td>${f.field3 ?? "--"}</td>
        <td>${f.field4 ?? "--"}</td>
        <td>${f.field5 ?? "--"}</td>
        <td>${f.field6 ?? "--"}</td>
      </tr>
    `;
  });

  drawChart(feeds);
}

function drawChart(feeds) {
  const metric = document.getElementById("metricSelect").value;

  const labels = feeds.map(f => new Date(f.created_at).toLocaleTimeString());
  const values = feeds.map(f => Number(f[metric] ?? 0));

  if (chart) chart.destroy();

  chart = new Chart(document.getElementById("chart"), {
    type: "line",
    data: {
      labels,
      datasets: [{
        label: metric,
        data: values,
        borderWidth: 2,
        tension: 0.3
      }]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false
    }
  });
}

document.getElementById("metricSelect").addEventListener("change", loadHistory);

async function init() {
  await loadData();
  await loadHistory();
}

init();
setInterval(init, 30000);