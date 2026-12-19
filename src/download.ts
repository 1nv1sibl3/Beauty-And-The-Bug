import { day, type CampusEvent } from "./events";
import anton from "@fontsource/anton/files/anton-latin-400-normal.woff2?inline";

// Render locally so a downloaded pass stays readable without the app or a connection.
export async function downloadTicket(event: CampusEvent, pass: string) {
  const artwork = document
    .querySelector(".ticketPass .poster svg")!
    .cloneNode(true) as SVGSVGElement;
  const style = document.createElementNS("http://www.w3.org/2000/svg", "style");
  style.textContent = `@font-face{font-family:Anton;src:url("${anton}")}svg{font-family:Anton}`;
  artwork.prepend(style);
  const img = new Image();
  img.src =
    "data:image/svg+xml;charset=utf-8," +
    encodeURIComponent(new XMLSerializer().serializeToString(artwork));
  await Promise.all([img.decode(), document.fonts.ready]);
  const canvas = document.createElement("canvas");
  canvas.width = 1440;
  canvas.height = 1692;
  const c = canvas.getContext("2d")!;
  c.scale(3, 3);
  c.fillStyle = "#faf9f5";
  c.fillRect(0, 0, 480, 564);
  c.fillStyle = event.color;
  c.fillRect(0, 0, 480, 216);
  if (event.id === "sound") {
    c.drawImage(img, 235, 23, 240, 170);
    c.fillStyle = "#181816";
    c.font = "42px Anton";
    c.fillText("SOUNDCHECK", 20, 125);
  } else c.drawImage(img, 0, 0, 480, 216);
  c.fillStyle = "#126040";
  c.font = "bold 14px DM";
  c.fillText("AFTERCLASS.   /   REGISTERED", 28, 256);
  c.fillStyle = "#161615";
  c.font = "800 36px Bricolage";
  c.fillText(event.title, 28, 300);
  c.font = "18px DM";
  c.fillText(event.club, 28, 330);
  c.font = "bold 18px DM";
  c.fillText(
    day(event) + ", " + event.date.getFullYear() + "   ·   " + event.time,
    28,
    380,
  );
  c.fillText(event.venue + "   ·   MITAOE, Pune", 28, 407);
  c.setLineDash([5, 5]);
  c.beginPath();
  c.moveTo(0, 439);
  c.lineTo(480, 439);
  c.stroke();
  for (let i = 0; i < 200; i += 5)
    c.fillRect(i + 28, 464, 1 + (pass.charCodeAt(i % pass.length) % 4), 40);
  c.fillText(pass, 295, 492);
  c.font = "14px DM";
  c.fillText(
    "Demo pass only  ·  No campus registration was submitted.",
    28,
    538,
  );
  const link = document.createElement("a");
  link.download = event.title + "-" + pass + ".png";
  link.href = canvas.toDataURL("image/png");
  link.click();
}
