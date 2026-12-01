const captureCrops={"ingame-090.png":{"w":2559,"h":1439,"x":0,"y":0,"cw":2559,"ch":1439},"mods-090.png":{"w":1441,"h":941,"x":0,"y":0,"cw":1441,"ch":941},"banner-090.png":{"w":1548,"h":1016,"x":0,"y":0,"cw":1548,"ch":1016},"essentials-090.png":{"w":1441,"h":936,"x":0,"y":0,"cw":1441,"ch":936},"name-090.png":{"w":1550,"h":1015,"x":0,"y":0,"cw":1550,"ch":1015},"instance-090.png":{"w":1549,"h":1015,"x":0,"y":0,"cw":1549,"ch":1015}};
const cropStyle=(image)=>{const c=captureCrops[image];return c?`--capture-ratio:${c.cw/c.ch};--image-scale:${c.w/c.cw*100}%;--image-x:${-c.x/c.cw*100}%;--image-y:${-c.y/c.ch*100}%;`:'';};
const capture=(image,caption)=>`<figure class="product-capture"><button type="button" class="capture-enlarge" style="${cropStyle(image)}" data-enlarge aria-label="Screenshot vergrößern"><img src="/assets/${image}" alt="${caption}" loading="lazy"></button><figcaption>${caption}</figcaption><small class="image-disclosure">Einige Screenshots wurden mit KI bearbeitet, um persönliche Daten zu anonymisieren.</small></figure>`;
const featureContent = {
 instances:{breadcrumb:"BIBLIOTHEK / INSTANZEN",footer:"Eigene Minecraft-Versionen und getrennte Mods.",html:capture("instance-090.png","Echte Instanzansicht mit neutralen Beispieldaten.")},
 mods:{breadcrumb:"INHALTE / MODRINTH",footer:"Passend zu Minecraft-Version und Modloader.",html:capture("mods-090.png","Mods direkt im Launcher entdecken und installieren.")},
 essentials:{breadcrumb:"INSTANZEN / NIVO ESSENTIALS",footer:"Optionales Mod-Paket und eigene Mod-Presets.",html:capture("essentials-090.png","Nivo Essentials bei der Instanzerstellung auswählen.")},
 banners:{breadcrumb:"PROFIL / BANNER",footer:"Eigene Bilder hochladen. Andere Nivo-Spieler sehen dein Cape.",html:capture("banner-090.png","Lade dein eigenes Bild hoch und trage es als Cape. Alle anderen Spieler mit passendem Nivo Client sehen dein ausgewähltes Banner nach dem automatischen Profilabgleich.")},
 profile:{breadcrumb:"MINECRAFT / DEIN NAME",footer:"Name, Chat und Tab-Vorschau mit eigenen Farben.",html:capture("name-090.png","Namensdesign mit Farbverlauf, Kontur und Schatten anpassen.")},
 ingame:{breadcrumb:"MINECRAFT / NIVO-MENÜ",footer:"Mit Right Shift öffnen. Fabric 26.3, 26.2 und 1.21.11.",html:capture("ingame-090.png","Das überarbeitete Nivo-Menü direkt im Spiel.")}
};

const tabs = [...document.querySelectorAll("[data-feature]")];
const featureImages = new Map();
function prepareFeature(content) {
  const source = content.html.match(/<img src="([^"]+)"/)?.[1];
  if (!source) return Promise.resolve(true);
  if (!featureImages.has(source)) {
    const image = new Image();
    image.decoding = "async";
    image.fetchPriority = "low";
    const ready = new Promise(resolve => {
      image.onload = async () => { try { await image.decode?.(); } catch {} resolve(true); };
      image.onerror = () => { featureImages.delete(source); resolve(false); };
    });
    featureImages.set(source, ready);
    image.src = source;
  }
  return featureImages.get(source);
}
// Start all six requests on entry, independent of which panel is selected.
Object.values(featureContent).forEach(content => void prepareFeature(content));
let activeFeature = null;
let featureRequest = 0;
let featureAnimation;
async function setFeature(tab, focus = false) {
  if (!tab) return;
  const content = featureContent[tab.dataset.feature];
  if (!content) return;
  const request = ++featureRequest;
  if (focus) tab.focus();
  if (activeFeature === tab.dataset.feature) return;
  const ready = await prepareFeature(content);
  if (!ready || request !== featureRequest) return;
  const changing = activeFeature !== null;
  activeFeature = tab.dataset.feature;
  tabs.forEach((item) => {
    const selected = item === tab;
    item.classList.toggle("active", selected);
    item.setAttribute("aria-selected", String(selected));
    item.tabIndex = selected ? 0 : -1;
  });
  featureAnimation?.cancel();
  document.querySelector("#panel-content").innerHTML = content.html.replace('loading="lazy"', 'loading="eager"');
  if (changing && !window.matchMedia?.("(prefers-reduced-motion: reduce)")?.matches)
    featureAnimation = document.querySelector("#panel-content").animate?.([{opacity:0,transform:"translateY(10px)"},{opacity:1,transform:"translateY(0)"}],{duration:280,easing:"ease-out"});
  document.querySelector("#panel-breadcrumb").textContent = content.breadcrumb;
  document.querySelector("#panel-footer-text").textContent = content.footer;
  document
    .querySelector("#feature-panel")
    .setAttribute("aria-labelledby", tab.id);
  if (focus) tab.focus();
}

tabs.forEach((tab, index) => {
  tab.addEventListener("click", () => setFeature(tab));
  tab.addEventListener("keydown", (event) => {
    let target;
    if (event.key === "ArrowRight" || event.key === "ArrowDown")
      target = (index + 1) % tabs.length;
    if (event.key === "ArrowLeft" || event.key === "ArrowUp")
      target = (index - 1 + tabs.length) % tabs.length;
    if (event.key === "Home") target = 0;
    if (event.key === "End") target = tabs.length - 1;
    if (target !== undefined) {
      event.preventDefault();
      setFeature(tabs[target], true);
    }
  });
});
setFeature(tabs[0]);

const menu = document.querySelector(".menu-toggle");
const links = document.querySelector("#nav-links");
function closeMenu() {
  links.classList.remove("open");
  menu.setAttribute("aria-expanded", "false");
  menu.setAttribute("aria-label", "Menü öffnen");
}
menu.addEventListener("click", () => {
  const open = links.classList.toggle("open");
  menu.setAttribute("aria-expanded", String(open));
  menu.setAttribute("aria-label", open ? "Menü schließen" : "Menü öffnen");
});
document
  .querySelectorAll(".nav a")
  .forEach((link) => link.addEventListener("click", closeMenu));
document.addEventListener("keydown", (event) => {
  if (event.key === "Escape") closeMenu();
});
document.addEventListener("click", (event) => {
  if (!event.target.closest(".nav")) closeMenu();
});

// An important notice (e.g. "Wichtig: …") stands out as a callout inside the release card.
function markImportantHighlight() {
  document.querySelectorAll("#release-highlights li").forEach((item) => {
    item.classList.toggle("is-important", /^(Wichtig|Important)\b/.test(item.textContent.trim()));
  });
}
document.addEventListener("nivo-language-change", markImportantHighlight);
markImportantHighlight();
// Datumsangaben im Versionsverlauf folgen der gewählten Sprache.
function formatTimelineDates() {
  document.querySelectorAll("time[data-date]").forEach((node) => {
    const date = new Date(node.dataset.date);
    if (!Number.isNaN(date.getTime()))
      node.textContent = date.toLocaleDateString(window.NivoSiteLanguage?.locale ?? "de-DE", { day: "numeric", month: "long", year: "numeric" });
  });
}
document.addEventListener("nivo-language-change", formatTimelineDates);
formatTimelineDates();
let release;
let pendingRelease;
let lastCheck = 0;
const checksum = document.querySelector("#checksum-value");
const copyButton = document.querySelector("#copy-checksum");
function refreshRelease() {
  if (pendingRelease) return pendingRelease;
  lastCheck = Date.now();
  release = undefined;
  copyButton.disabled = true;
  checksum.textContent = "Prüfsumme wird geladen …";
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 5000);
  pendingRelease = (async () => {
    try {
      const response = await fetch("/release.json", {
        cache: "no-store",
        signal: controller.signal,
      });
      if (!response.ok) throw new Error("Release-Information nicht erreichbar");
      const data = await response.json();
      if (
        !/^\d+\.\d+\.\d+(?:-[0-9A-Za-z.-]+)?$/.test(data.version) ||
        !/^\/downloads\/Nivo-Client-[A-Za-z0-9._-]+\.exe$/.test(data.file) ||
        !/^[a-f0-9]{64}$/.test(data.sha256) ||
        !Number.isSafeInteger(data.bytes) ||
        data.bytes <= 0
      )
        throw new Error("Ungültiger Release");
      release = data;
      const linuxVersion = data.linux?.length ? data.version : data.retainedLinux?.version;
      const linuxArtifacts = data.linux?.length ? data.linux : data.retainedLinux?.artifacts;
      const linuxChoice = document.querySelector('[data-linux-choice]');
      const validLinux = (/^\d+\.\d+\.\d+$/.test(linuxVersion ?? '') && Array.isArray(linuxArtifacts) ? linuxArtifacts : []).filter(artifact => {
        const suffix = artifact.kind === 'deb' ? 'amd64.deb' : artifact.kind === 'appimage' ? 'x86_64.AppImage' : null;
        return suffix && artifact.file === `/downloads/Nivo-Client-${linuxVersion}-${suffix}`;
      });
      if (linuxChoice) {
        linuxChoice.hidden = !validLinux.length;
        linuxChoice.onclick = () => {
          let dialog = document.querySelector('.linux-choice-dialog');
          if (!dialog) {
            dialog = document.createElement('dialog');
            dialog.className = 'linux-choice-dialog';
            dialog.innerHTML = '<button class="linux-close" type="button" aria-label="Schließen">×</button><h2>Nivo für Linux</h2><p>Linux-Beta · 64 Bit (x86_64)<br>Ubuntu 22.04 / Debian 12 oder neuer.</p><div class="linux-package-options"></div><p class="linux-note">Auf einem echten Linux-PC wurde die Microsoft-Anmeldung mit Spielstart noch nicht vollständig getestet.</p>';
            document.body.append(dialog);
            dialog.querySelector('.linux-close').onclick = () => dialog.close();
            dialog.addEventListener('click', e => { if (e.target === dialog) dialog.close(); });
          }
          const options = dialog.querySelector('.linux-package-options');
          options.replaceChildren();
          for (const artifact of validLinux) {
            const link = document.createElement('a'); link.href = artifact.file; link.className = 'linux-package';
            const title = document.createElement('strong'); title.textContent = artifact.kind === 'deb' ? 'Debian / Ubuntu · .deb' : 'Andere Distributionen · AppImage';
            const detail = document.createElement('span'); detail.textContent = artifact.kind === 'deb' ? 'Über die Paketverwaltung installieren.' : 'Herunterladen, ausführbar machen und starten. FUSE kann erforderlich sein.';
            link.append(title, detail); link.addEventListener('click', () => countSiteEvent('download')); options.append(link);
          }
          dialog.showModal();
        };
      }
      const linuxDownloads = document.querySelector('.linux-downloads');
      if (linuxDownloads) {
        linuxDownloads.replaceChildren();
        const linux = validLinux;
        for (const artifact of linux) {
          const suffix = artifact.kind === 'deb' ? 'amd64.deb' : artifact.kind === 'appimage' ? 'x86_64.AppImage' : null;
          if (!suffix || artifact.file !== `/downloads/Nivo-Client-${linuxVersion}-${suffix}`) continue;
          const link = document.createElement('a');
          link.href = artifact.file;
          link.textContent = artifact.kind === 'deb' ? 'Linux · Debian / Ubuntu (.deb)' : 'Linux · AppImage';
          linuxDownloads.append(link);
        }
        linuxDownloads.hidden = !linuxDownloads.children.length;
        if (!linuxDownloads.hidden) {
          const note = document.createElement('small');
          note.textContent = 'Linux-Beta · x86_64 · Ubuntu 22.04 / Debian 12 oder neuer · Updates bei größeren Veröffentlichungen';
          linuxDownloads.append(note);
        }
      }
      checksum.textContent = data.bootstrap?.sha256 ?? data.sha256;
      copyButton.disabled = false;
      document.querySelectorAll("[data-release-version]").forEach((node) => {
        node.textContent = /^\d+\.\d+\.\d+(?:\.\d+| H[1-9]\d*)?$/.test(data.displayVersion ?? '') ? data.displayVersion : data.version;
      });
      document.querySelector("#download-size").textContent =
        `${((data.bootstrap?.bytes ?? data.bytes) / 1024 / 1024).toLocaleString(window.NivoSiteLanguage?.locale??"de-DE", { maximumFractionDigits: 1 })} MB · Version ${/^\d+\.\d+\.\d+(?:\.\d+| H[1-9]\d*)?$/.test(data.displayVersion ?? '') ? data.displayVersion : data.version}`;
      const list = document.querySelector("#release-highlights");
      const highlights = Array.isArray(data.highlights)
        ? data.highlights
            .filter((text) => typeof text === "string" && text.length <= 180)
            .slice(0, 8)
        : [];
      list.replaceChildren(
        ...highlights.map((text) => {
          const item = document.createElement("li");
          item.textContent = text;
          return item;
        }),
      );
      list.parentElement.hidden = !highlights.length;
      markImportantHighlight();
      const overview=document.querySelector("#latest-release-notes");
      if(overview)overview.replaceChildren(...highlights.map(text=>{const li=document.createElement("li");li.textContent=text;return li;}));
      const date=document.querySelector("#release-date");
      if(date&&data.publishedAt&&!Number.isNaN(Date.parse(data.publishedAt))){date.dataset.date=data.publishedAt;date.setAttribute("datetime",data.publishedAt);formatTimelineDates();}
    } catch {
      checksum.textContent = "Prüfsumme momentan nicht verfügbar.";
    } finally {
      clearTimeout(timeout);
      pendingRelease = undefined;
    }
  })();
  return pendingRelease;
}
// Keep the stable URL even in tabs that stay open across a new deployment.
// Cloudflare serves this alias with no-store; metadata is refreshed separately.
for (const link of document.querySelectorAll("a[download]")) {
  link.href = "/downloads/Nivo-Client-Setup.exe";
  link.addEventListener("click", () => {
    void refreshRelease();
  });
}
const downloadNotice=document.querySelector('.download-notice');
let downloadTrigger, downloadPreviousOverflow='';
if(downloadNotice){
 document.querySelectorAll('a[download]').forEach(link=>link.addEventListener('click',()=>{
  if(typeof downloadNotice.showModal!=='function')return;
  if(downloadNotice.open)return;
  downloadTrigger=link;downloadPreviousOverflow=document.body.style.overflow;
  downloadNotice.showModal();document.body.style.overflow='hidden';
 }));
 const closeDownload=()=>downloadNotice.close();
 downloadNotice.querySelector('.download-notice-close').addEventListener('click',closeDownload);
 downloadNotice.querySelector('.download-notice-cancel').addEventListener('click',closeDownload);
 downloadNotice.addEventListener('click',event=>{if(event.target===downloadNotice)closeDownload();});
 downloadNotice.addEventListener('close',()=>{document.body.style.overflow=downloadPreviousOverflow;downloadTrigger?.focus({preventScroll:true});});
}
window.addEventListener("focus", () => {
  if (Date.now() - lastCheck > 30000) void refreshRelease();
});
document.addEventListener("visibilitychange", () => {
  if (!document.hidden && Date.now() - lastCheck > 30000) void refreshRelease();
});
void refreshRelease();
copyButton.addEventListener("click", async () => {
  const status = document.querySelector("#copy-status");
  if (!release) {
    status.textContent = "Prüfsumme wird noch geladen.";
    return;
  }
  try {
    await navigator.clipboard.writeText(release.bootstrap?.sha256 ?? release.sha256);
    status.textContent = "Prüfsumme kopiert.";
  } catch {
    status.textContent =
      "Bitte die angezeigte Prüfsumme markieren und kopieren.";
  }
});

if('IntersectionObserver' in window&&!window.matchMedia('(prefers-reduced-motion: reduce)').matches){
 const observer=new IntersectionObserver(entries=>{for(const entry of entries)if(entry.isIntersecting){entry.target.classList.add('reveal-visible');observer.unobserve(entry.target);}},{threshold:.08});
 document.querySelectorAll('.feature-section,.community,.development,#download,.intro-strip,.faq,.why-section,.identity-section,.versions-section,.release-overview').forEach(el=>{el.classList.add('reveal-ready');observer.observe(el);});
}

// Fester Download-Button (nur schmale Fenster): erscheint nach dem Hero und verschwindet beim Download-Bereich.
{
 const sticky=document.querySelector('.sticky-download');
 const heroButton=document.querySelector('.hero-actions .button.primary');
 const downloadSection=document.querySelector('#download');
 if(sticky&&heroButton&&downloadSection&&'IntersectionObserver' in window){
  const seen={hero:true,download:false};
  const sync=()=>sticky.classList.toggle('is-visible',!seen.hero&&!seen.download);
  const watch=(node,key)=>new IntersectionObserver(entries=>{seen[key]=entries[entries.length-1].isIntersecting;sync();}).observe(node);
  watch(heroButton,'hero');watch(downloadSection,'download');
 }
}

const navShell=document.querySelector('.nav-shell');
if(navShell){
  const syncNav=()=>navShell.classList.toggle('is-solid', window.scrollY>24);
  syncNav();
  window.addEventListener('scroll', syncNav, {passive:true});
}

// Same-page enlargement: no new browser tab and no download navigation.
const lightbox=document.querySelector('.screenshot-lightbox');
let screenshotTrigger;
let lightboxScrollY=0;
// Alle Screenshots in Reihenfolge der Funktionen: Pfeiltasten und Pfeil-Schaltflächen blättern darin.
const gallery=[
 {file:'launcher-overview-090.png',ratio:1.539,alt:'Nivo Launcher mit Instanzen, Modsuche, Banner, Skins und Cosmetics. Beispieldaten statt privater Kontonamen.'},
 ...['instances','mods','essentials','banners','profile','ingame'].map(key=>{
  const file=featureContent[key].html.match(/assets\/([^"]+)"/)[1];
  return {file,alt:featureContent[key].html.match(/alt="([^"]+)"/)[1],style:cropStyle(file)};
 })
];
let galleryIndex=0;
const galleryText=value=>window.NivoSiteLanguage?.text?window.NivoSiteLanguage.text(value):value;
function showGalleryImage(index,animate=true){
 galleryIndex=(index+gallery.length)%gallery.length;
 const item=gallery[galleryIndex];
 const frame=lightbox.querySelector('.lightbox-capture');
 const image=lightbox.querySelector('img');
 frame.style.cssText=item.style||`--capture-ratio:${item.ratio||1.5};`;
 image.src=`/assets/${item.file}`;
 image.alt=galleryText(item.alt);
 lightbox.querySelector('p').textContent=image.alt;
 lightbox.querySelector('.lightbox-count').textContent=`${galleryIndex+1} / ${gallery.length}`;
 if(animate&&!window.matchMedia('(prefers-reduced-motion: reduce)').matches)frame.animate?.([{opacity:0.2},{opacity:1}],{duration:200,easing:'ease-out'});
 for(const near of [galleryIndex-1,galleryIndex+1]){const n=gallery[(near+gallery.length)%gallery.length];new Image().src=`/assets/${n.file}`;}
}
document.addEventListener('click',event=>{
 const trigger=event.target.closest('[data-enlarge]');
 if(!trigger||!lightbox)return;
 event.preventDefault();
 const source=trigger.querySelector('img');if(!source)return;
 screenshotTrigger=trigger;
 lightboxScrollY=window.scrollY;
 const file=new URL(source.getAttribute('src'),location.href).pathname.split('/').pop();
 const found=gallery.findIndex(item=>item.file===file);
 showGalleryImage(found<0?0:found,false);
 lightbox.showModal();
 document.body.style.overflow='hidden';
 document.body.style.position='fixed';
 document.body.style.top=`-${lightboxScrollY}px`;
 document.body.style.left='0';
 document.body.style.right='0';
});
lightbox?.querySelector('.lightbox-close').addEventListener('click',()=>lightbox.close());
lightbox?.querySelector('.lightbox-prev').addEventListener('click',()=>showGalleryImage(galleryIndex-1));
lightbox?.querySelector('.lightbox-next').addEventListener('click',()=>showGalleryImage(galleryIndex+1));
lightbox?.addEventListener('keydown',event=>{
 if(event.key==='ArrowLeft'){event.preventDefault();showGalleryImage(galleryIndex-1);}
 else if(event.key==='ArrowRight'){event.preventDefault();showGalleryImage(galleryIndex+1);}
 else if(event.key==='Home'){event.preventDefault();showGalleryImage(0);}
 else if(event.key==='End'){event.preventDefault();showGalleryImage(gallery.length-1);}
});
{ // Wischen auf Touchgeräten
 let startX=null;
 lightbox?.addEventListener('pointerdown',event=>{startX=event.pointerType==='touch'?event.clientX:null;});
 lightbox?.addEventListener('pointerup',event=>{
  if(startX===null)return;
  const dx=event.clientX-startX;startX=null;
  if(Math.abs(dx)>60)showGalleryImage(galleryIndex+(dx<0?1:-1));
 });
}
lightbox?.addEventListener('click',event=>{if(event.target===lightbox)lightbox.close();});
lightbox?.addEventListener('close',()=>{
 document.body.style.overflow='';
 document.body.style.position='';
 document.body.style.top='';
 document.body.style.left='';
 document.body.style.right='';
 // Restore instantly: html has smooth scrolling, which would visibly glide back from the top.
 window.scrollTo({top:lightboxScrollY,left:0,behavior:'instant'});
 screenshotTrigger?.focus({preventScroll:true});
});

// Soft accordion open/close for FAQ + checksum (keeps native <details> working).
(() => {
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  document.querySelectorAll(".faq-list details, details.checksum, details.timeline-details").forEach((details) => {
    const body = details.querySelector(".details-body");
    if (!body) return;
    let animating = false;

    details.addEventListener("click", (event) => {
      const summary = event.target.closest("summary");
      if (!summary || !details.contains(summary) || summary.parentElement !== details) return;
      if (reduceMotion || animating) return;
      event.preventDefault();
      animating = true;

      if (details.open) {
        body.style.gridTemplateRows = "1fr";
        void body.offsetHeight;
        body.style.gridTemplateRows = "0fr";
        window.setTimeout(() => {
          details.removeAttribute("open");
          body.style.gridTemplateRows = "";
          animating = false;
        }, 280);
        return;
      }

      details.setAttribute("open", "");
      body.style.gridTemplateRows = "0fr";
      void body.offsetHeight;
      body.style.gridTemplateRows = "1fr";
      window.setTimeout(() => {
        body.style.gridTemplateRows = "";
        animating = false;
      }, 280);
    });
  });
})();

// Aggregate counters only: no cookies, visitor IDs, page URLs or account data.
const countSiteEvent=event=>{if(navigator.doNotTrack==='1')return;void fetch('https://nivo-api.jonasneubauer94.workers.dev/collect',{method:'POST',credentials:'omit',headers:{'Content-Type':'text/plain'},body:JSON.stringify({event}),keepalive:true}).catch(()=>{});};
countSiteEvent('pageview');
document.addEventListener('click',event=>{const link=event.target.closest('a');if(!link||event.defaultPrevented)return;if(link.hasAttribute('download')||link.closest('.linux-downloads'))countSiteEvent('download');else if(/^https:\/\/(discord.gg|discord.com)\//.test(link.href))countSiteEvent('discord');});
