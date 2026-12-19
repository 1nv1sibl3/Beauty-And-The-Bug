import { day, type CampusEvent } from "./events";
import anton from "@fontsource/anton/files/anton-latin-400-normal.woff2?inline";

// Render locally so a downloaded pass stays readable without the app or a connection.
export async function downloadTicket(
  event: CampusEvent,
  pass: string,
  attendee?: string,
) {
  const artwork = document
    .querySelector(".ticketPass .poster svg")!
    .cloneNode(true) as SVGSVGElement;
  const style = document.createElementNS("http://www.w3.org/2000/svg", "style");
  style.textContent = `@font-face{font-family:Anton;src:url("${anton}")}svg{font-family:Anton}`;
  artwork.prepend(style);
  const ink = document
    .querySelector(".ticketPass .imprint")!
    .cloneNode(true) as SVGSVGElement;
  ink.setAttribute("color", "#13643d");
  ink.setAttribute("width", "600");
  ink.setAttribute("height", "156");
  ink.prepend(style.cloneNode(true));
  const impression = new Image();
  impression.src =
    "data:image/svg+xml;charset=utf-8," +
    encodeURIComponent(new XMLSerializer().serializeToString(ink));
  const mark = new Image();
  mark.src = import.meta.env.BASE_URL + "mark.svg";
  const img = new Image();
  img.src =
    "data:image/svg+xml;charset=utf-8," +
    encodeURIComponent(new XMLSerializer().serializeToString(artwork));
  await Promise.all([
    img.decode(),
    mark.decode(),
    impression.decode(),
    document.fonts.ready,
  ]);
  const canvas = document.createElement("canvas");
  canvas.width = 1440;
  const c = canvas.getContext("2d")!;
  c.font = "bold 20px DM";
  const lines: string[] = [];
  let line = "";
  for (const { segment: char } of new Intl.Segmenter(undefined, {
    granularity: "grapheme",
  }).segment(attendee || "")) {
    if (c.measureText(line + char).width > 422) {
      lines.push(line);
      line = "";
    }
    line += char;
  }
  if (line) lines.push(line);
  const extra = lines.length ? 34 + lines.length * 26 : 0;
  canvas.height = (564 + extra) * 3;
  c.scale(3, 3);
  c.fillStyle = "#faf9f5";
  c.fillRect(0, 0, 480, 564 + extra);
  c.fillStyle = event.color;
  c.fillRect(0, 0, 480, 216);
  if (event.id === "sound") {
    c.drawImage(img, 235, 23, 240, 170);
    c.fillStyle = "#181816";
    c.font = "42px Anton";
    c.fillText("SOUNDCHECK", 20, 125);
  } else c.drawImage(img, 0, 0, 480, 216);
  c.drawImage(mark, 28, 235, 26, 26);
  c.fillStyle = "#181816";
  c.font = "800 22px Bricolage";
  c.fillText("Afterclass.", 61, 255);
  c.save();
  c.translate(380, 249);
  c.rotate(-Math.PI / 36);
  c.drawImage(impression, -70, -18.2, 140, 36.4);
  c.restore();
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
  if (lines.length) {
    c.font = "bold 12px DM";
    c.fillText("ADMIT ONE", 28, 442);
    c.font = "bold 20px DM";
    lines.forEach((line, i) => c.fillText(line, 28, 468 + i * 26, 424));
    c.translate(0, extra);
  }
  c.font = "bold 17px DM";
  c.setLineDash([5, 5]);
  c.beginPath();
  c.moveTo(0, 439);
  c.lineTo(480, 439);
  c.stroke();
  c.save();
  c.globalCompositeOperation = "destination-out";
  for (const x of [0, 480]) {
    c.beginPath();
    c.arc(x, 439, 13, 0, 2 * Math.PI);
    c.fill();
  }
  c.restore();
  for (let i = 0; i < 200; i += 5)
    c.fillRect(i + 28, 464, 1 + (pass.charCodeAt(i % pass.length) % 4), 40);
  c.fillText(pass, 277, 492, 175);
  c.font = "14px DM";
  c.fillText("Saved on this device only.", 28, 538);
  const link = document.createElement("a");
  link.download = event.title + "-" + pass + ".png";
  link.href = canvas.toDataURL("image/png");
  link.click();
}
