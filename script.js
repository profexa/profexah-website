document.addEventListener("DOMContentLoaded", () => {
  const heroArt = document.querySelector(".hero-art");
  const supportsHover = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
  const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  if (supportsHover && !prefersReducedMotion) {
    heroArt.addEventListener("pointermove", (event) => {
      const bounds = heroArt.getBoundingClientRect();
      const horizontal = (event.clientX - bounds.left) / bounds.width - 0.5;
      const vertical = (event.clientY - bounds.top) / bounds.height - 0.5;
      heroArt.style.setProperty("--tilt-x", `${vertical * -10}deg`);
      heroArt.style.setProperty("--tilt-y", `${horizontal * 10}deg`);
    });

    heroArt.addEventListener("pointerleave", () => {
      heroArt.style.setProperty("--tilt-x", "0deg");
      heroArt.style.setProperty("--tilt-y", "0deg");
    });
  }

  const menuToggle = document.querySelector(".menu-toggle");
  const navigation = document.querySelector(".primary-nav");
  const navigationLinks = navigation.querySelectorAll("a");

  menuToggle.addEventListener("click", () => {
    const isExpanded = menuToggle.getAttribute("aria-expanded") === "true";
    menuToggle.setAttribute("aria-expanded", String(!isExpanded));
    menuToggle.setAttribute("aria-label", isExpanded ? "Open navigation" : "Close navigation");
    navigation.classList.toggle("is-open", !isExpanded);
  });

  navigationLinks.forEach((link) => {
    link.addEventListener("click", () => {
      menuToggle.setAttribute("aria-expanded", "false");
      menuToggle.setAttribute("aria-label", "Open navigation");
      navigation.classList.remove("is-open");
    });
  });

  const tabOverlay = document.querySelector("#tab-overlay");
  const tabOverlayTitle = document.querySelector("#tab-overlay-title");
  const tabOverlayContent = document.querySelector("#tab-overlay-content");
  const tabOverlayClose = document.querySelector(".tab-overlay-close");
  const tabLabels = {
    "#resume": "Professional Profile",
    "#expertise": "Areas of Expertise",
    "#opportunities": "Opportunities",
    "#careers": "Career Pathways",
    "#products": "Products",
    "#airtime": "Airtime Top-Up",
    "#contact": "Get in Touch"
  };

  function closeTabOverlay() {
    if (typeof tabOverlay.close === "function") {
      tabOverlay.close();
    } else {
      tabOverlay.removeAttribute("open");
    }
  }

  navigationLinks.forEach((link) => {
    if (!link.hash) return;
    link.addEventListener("click", (event) => {
      const source = document.querySelector(link.hash);
      if (!source || !tabLabels[link.hash]) return;
      event.preventDefault();

      const clone = source.cloneNode(true);
      clone.removeAttribute("id");
      clone.querySelectorAll("[id]").forEach((element) => element.removeAttribute("id"));
      clone.querySelectorAll("[aria-labelledby]").forEach((element) => element.removeAttribute("aria-labelledby"));

      tabOverlayTitle.textContent = tabLabels[link.hash];
      tabOverlayContent.replaceChildren(clone);
      tabOverlayContent.scrollTo({ top: 0 });

      if (typeof tabOverlay.showModal === "function") {
        tabOverlay.showModal();
      } else {
        tabOverlay.setAttribute("open", "");
      }
    });
  });

  tabOverlayClose.addEventListener("click", closeTabOverlay);
  tabOverlay.addEventListener("click", (event) => {
    if (event.target === tabOverlay) closeTabOverlay();
  });

  document.addEventListener("change", (event) => {
    if (!event.target.matches('input[name="airtime-payment"]')) return;
    const form = event.target.closest(".airtime-form");
    const mpesaPhone = form.querySelector(".mpesa-number-row");
    const isMpesa = event.target.value === "mpesa";
    mpesaPhone.hidden = !isMpesa;
    mpesaPhone.querySelector("input").required = isMpesa;
  });

  const professionalContact = document.querySelector(".resume-email");
  professionalContact.addEventListener("click", (event) => {
    event.preventDefault();
    const gmailWindow = window.open(
      professionalContact.href,
      "profexah-gmail-compose",
      "popup=yes,width=860,height=720,resizable=yes,scrollbars=yes"
    );

    if (gmailWindow) {
      gmailWindow.opener = null;
    } else {
      window.location.assign(professionalContact.href);
    }
  });

  const cookieBanner = document.querySelector("#cookie-banner");
  const cookieDismiss = document.querySelector("#cookie-dismiss");
  const cookieName = "profexah_cookie_notice";
  let activeDialog = null;
  let activeDialogTrigger = null;

  function hasCookie(name) {
    return document.cookie.split(";").some((cookie) => cookie.trim().startsWith(`${name}=`));
  }

  function rememberCookieNotice() {
    const secure = window.location.protocol === "https:" ? "; Secure" : "";
    document.cookie = `${cookieName}=acknowledged; Max-Age=15552000; Path=/; SameSite=Lax${secure}`;
    cookieBanner.hidden = true;
  }

  function closeDialog(dialog) {
    if (typeof dialog.close === "function") {
      dialog.close();
    } else {
      dialog.removeAttribute("open");
      if (activeDialogTrigger) activeDialogTrigger.focus();
      activeDialog = null;
      activeDialogTrigger = null;
    }
  }

  cookieBanner.hidden = hasCookie(cookieName);

  cookieDismiss.addEventListener("click", rememberCookieNotice);

  document.querySelectorAll("[data-open-dialog]").forEach((trigger) => {
    trigger.addEventListener("click", () => {
      const dialog = document.getElementById(trigger.dataset.openDialog);
      if (!dialog) {
        console.error(`Missing legal dialog: ${trigger.dataset.openDialog}`);
        return;
      }

      activeDialog = dialog;
      activeDialogTrigger = trigger;
      if (typeof dialog.showModal === "function") {
        dialog.showModal();
      } else {
        dialog.setAttribute("open", "");
      }
      dialog.querySelector(".dialog-close").focus();
    });
  });

  document.querySelectorAll(".legal-dialog").forEach((dialog) => {
    dialog.querySelectorAll("[data-close-dialog]").forEach((button) => {
      button.addEventListener("click", () => closeDialog(dialog));
    });

    dialog.addEventListener("click", (event) => {
      if (event.target === dialog) closeDialog(dialog);
    });

    dialog.addEventListener("close", () => {
      if (activeDialog !== dialog) return;
      if (activeDialogTrigger) activeDialogTrigger.focus();
      activeDialog = null;
      activeDialogTrigger = null;
    });
  });

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && activeDialog && typeof activeDialog.close !== "function") {
      closeDialog(activeDialog);
    }
  });

  document.querySelector("#cookie-dialog-continue").addEventListener("click", () => {
    rememberCookieNotice();
    closeDialog(document.querySelector("#cookies-dialog"));
  });

  const sectionLinks = Array.from(navigationLinks).filter((link) => link.hash);
  const observedSections = sectionLinks
    .map((link) => document.querySelector(link.hash))
    .filter((section) => section !== null);

  const sectionObserver = new IntersectionObserver((entries) => {
    const currentLine = window.innerHeight * 0.35;
    const currentSection = observedSections
      .filter((section) => {
        const bounds = section.getBoundingClientRect();
        return bounds.top <= currentLine && bounds.bottom > 0;
      })
      .sort((first, second) => second.getBoundingClientRect().top - first.getBoundingClientRect().top)[0]
      || observedSections.find((section) => section.getBoundingClientRect().top > currentLine);

    if (!currentSection) return;

    sectionLinks.forEach((link) => {
      const isCurrent = link.hash === `#${currentSection.id}`;
      link.classList.toggle("active", isCurrent);
      if (isCurrent) {
        link.setAttribute("aria-current", "location");
      } else {
        link.removeAttribute("aria-current");
      }
    });
  }, { rootMargin: "-20% 0px -60% 0px", threshold: [0, 0.25, 0.5] });

  observedSections.forEach((section) => sectionObserver.observe(section));

  const careerProfiles = {
    "software-developer": {
      index: "PATH / 01",
      title: "Software Developer",
      summary: "Build and improve software by turning user and business needs into reliable, maintainable applications.",
      focus: "Software developers work with a team to understand a problem, design a solution, write code, and support the result after release. The exact work varies by product and may focus on websites, mobile apps, business systems, or services.",
      responsibilities: [
        "Clarify requirements and split work into small, testable changes.",
        "Write readable code that follows the project’s conventions.",
        "Review changes, test behavior, and fix defects.",
        "Document decisions and help maintain released software."
      ],
      workflow: [
        { title: "Understand the need", detail: "Talk through the user problem, acceptance criteria, constraints, and edge cases with the team." },
        { title: "Plan the change", detail: "Choose an approach, identify affected components, and agree on a manageable implementation." },
        { title: "Build and verify", detail: "Implement the change, add or update tests, and review the result with peers." },
        { title: "Release and learn", detail: "Deploy through the team’s release process, monitor behavior, and refine from feedback." }
      ],
      tools: ["A programming language", "Git", "Code editor / IDE", "Automated tests", "Issue tracker"],
      preparation: [
        { title: "Learn fundamentals", detail: "Practice one language, data structures, debugging, and basic software design." },
        { title: "Build small projects", detail: "Create a few complete examples and explain your choices and trade-offs." },
        { title: "Practice collaboration", detail: "Use version control, write clear notes, and ask for code review." }
      ]
    },
    "it-support": {
      index: "PATH / 02",
      title: "IT Support Specialist",
      summary: "Help people get back to work by diagnosing technology issues and resolving or escalating them clearly.",
      focus: "IT support is a service role as well as a technical one. Specialists gather useful information, isolate the cause, apply approved fixes, and keep the user informed while protecting accounts and company data.",
      responsibilities: [
        "Receive requests and assess impact, urgency, and scope.",
        "Troubleshoot devices, accounts, connectivity, and common software.",
        "Record steps and outcomes in a ticketing or service system.",
        "Escalate issues that need additional access or specialist knowledge."
      ],
      workflow: [
        { title: "Listen and clarify", detail: "Confirm what the user expected, what happened, when it began, and who or what is affected." },
        { title: "Triage the request", detail: "Set priority using team policy and check for a known issue or approved support procedure." },
        { title: "Diagnose and resolve", detail: "Test likely causes one at a time, explain the fix, and verify the service works for the user." },
        { title: "Document and follow up", detail: "Record the resolution, escalate with clear evidence if needed, and confirm the user is unblocked." }
      ],
      tools: ["Ticketing system", "Remote support tools", "Device management", "Knowledge base", "Account administration"],
      preparation: [
        { title: "Strengthen IT basics", detail: "Study operating systems, hardware, identity and access, and basic networking." },
        { title: "Practice troubleshooting", detail: "Use a repeatable process: observe, form a hypothesis, test, verify, and document." },
        { title: "Develop service skills", detail: "Practice calm communication, clear explanations, privacy awareness, and appropriate escalation." }
      ]
    },
    "systems-administrator": {
      index: "PATH / 03",
      title: "Systems Administrator",
      summary: "Operate and maintain the systems an organization relies on, balancing availability, security, and supportability.",
      focus: "Systems administrators look after servers, user accounts, endpoints, and shared services. Good operations are planned and documented: routine changes are tested, access is controlled, and recovery procedures are checked before they are needed.",
      responsibilities: [
        "Provision and maintain systems, accounts, and permissions.",
        "Apply updates and configuration changes through approved processes.",
        "Monitor service health, capacity, backups, and operational alerts.",
        "Automate repeatable tasks and keep runbooks current."
      ],
      workflow: [
        { title: "Assess the service", detail: "Understand dependencies, owners, users, security requirements, and current health." },
        { title: "Plan the change", detail: "Review risk, test in a suitable environment, schedule work, and prepare a rollback plan." },
        { title: "Apply and validate", detail: "Make the approved change, check logs and service behavior, and confirm access still works as intended." },
        { title: "Record and improve", detail: "Update inventory and runbooks, review monitoring, and capture lessons from incidents or maintenance." }
      ],
      tools: ["Linux / Windows administration", "Identity management", "Monitoring and logs", "Backup and recovery", "Scripting / automation"],
      preparation: [
        { title: "Build a lab safely", detail: "Practice with virtual machines and test services isolated from real systems." },
        { title: "Learn operations", detail: "Study permissions, patching, backups, networking, logging, and change management." },
        { title: "Document your work", detail: "Write simple setup notes and recovery steps that another administrator can follow." }
      ]
    },
    "cybersecurity-analyst": {
      index: "PATH / 04",
      title: "Cybersecurity Analyst",
      summary: "Help an organization understand security risks, investigate alerts, and coordinate measured responses.",
      focus: "Analysts combine technical evidence with careful judgment. They validate alerts, keep investigations within authorized scope, preserve useful records, and work with system owners to reduce risk without disrupting essential services unnecessarily.",
      responsibilities: [
        "Review security alerts and distinguish likely incidents from benign activity.",
        "Collect and correlate relevant logs and other authorized evidence.",
        "Escalate or coordinate response using the organization’s incident plan.",
        "Document findings and recommend practical defensive improvements."
      ],
      workflow: [
        { title: "Validate the alert", detail: "Check the detection context, affected assets, timeline, and available evidence using approved tools." },
        { title: "Assess scope and impact", detail: "Correlate relevant records and consult system owners to understand what may be affected." },
        { title: "Coordinate response", detail: "Follow incident procedures, involve the right responders, and record decisions and actions." },
        { title: "Close the loop", detail: "Summarize evidence and impact, track remediation, and suggest tuning or prevention improvements." }
      ],
      tools: ["Log analysis / SIEM", "Endpoint security console", "Incident tracking", "Identity and access concepts", "Security documentation"],
      preparation: [
        { title: "Learn foundations", detail: "Study networking, operating systems, identity, common security controls, and risk concepts." },
        { title: "Use legal practice labs", detail: "Build defensive analysis skills in training environments where you have explicit permission." },
        { title: "Practice clear reporting", detail: "Explain what is known, what remains uncertain, the impact, and the next responsible action." }
      ]
    },
    "data-analyst": {
      index: "PATH / 05",
      title: "Data Analyst",
      summary: "Turn trustworthy data into useful findings that help teams answer questions and make decisions.",
      focus: "Data analysts work with stakeholders to define a question, locate appropriate data, check its quality, and choose a suitable analysis. They communicate limitations as well as findings so that charts and metrics are interpreted in context.",
      responsibilities: [
        "Translate business questions into measurable definitions.",
        "Collect, clean, validate, and document relevant data.",
        "Query and analyze data using appropriate methods.",
        "Present results and limitations in clear reports or dashboards."
      ],
      workflow: [
        { title: "Define the question", detail: "Agree on the decision to support, metric definitions, timeframe, and intended audience." },
        { title: "Prepare the data", detail: "Check permissions and provenance, assess quality, and document cleaning or exclusions." },
        { title: "Analyze and validate", detail: "Use queries or analysis tools, test assumptions, and compare results with known context." },
        { title: "Communicate insight", detail: "Show the relevant evidence, explain uncertainty, and suggest responsible next steps." }
      ],
      tools: ["SQL", "Spreadsheets", "Python or R", "Visualization tools", "Data dictionaries"],
      preparation: [
        { title: "Practice core tools", detail: "Learn spreadsheet analysis and SQL, then add a scripting or visualization tool." },
        { title: "Create a small analysis", detail: "Use a public dataset and describe data quality, method, result, and limitations." },
        { title: "Explain findings simply", detail: "Practice tailoring a concise story and chart to a specific decision-maker." }
      ]
    },
    "network-cloud-engineer": {
      index: "PATH / 06",
      title: "Network & Cloud Engineer",
      summary: "Design, configure, and operate the network and cloud infrastructure that connects applications and people.",
      focus: "This work spans connectivity, compute, storage, identity, and monitoring. Engineers make changes deliberately: they document the intended design, check security and cost, validate connectivity, and plan for failures and recovery.",
      responsibilities: [
        "Configure network services and cloud resources to meet requirements.",
        "Monitor availability, performance, capacity, and operational cost.",
        "Apply access controls and coordinate infrastructure changes.",
        "Troubleshoot connectivity and reliability issues with service teams."
      ],
      workflow: [
        { title: "Gather requirements", detail: "Clarify users, traffic, availability, security, data location, and cost constraints." },
        { title: "Design the environment", detail: "Plan network boundaries, naming, permissions, resilience, and observability." },
        { title: "Implement safely", detail: "Use reviewed configuration or infrastructure-as-code, test in stages, and keep rollback options." },
        { title: "Operate and optimize", detail: "Monitor service objectives, investigate incidents, patch systems, and review cost and capacity." }
      ],
      tools: ["Networking fundamentals", "Cloud provider console / CLI", "Infrastructure as code", "Monitoring", "Configuration management"],
      preparation: [
        { title: "Learn networking", detail: "Understand addressing, routing, DNS, HTTP, firewalls, and how to troubleshoot connectivity." },
        { title: "Practice in a sandbox", detail: "Deploy a small test environment and remove resources when finished to control cost." },
        { title: "Study reliability", detail: "Practice access control, monitoring, backups, change review, and incident documentation." }
      ]
    },
    "cad-designer": {
      index: "PATH / 07",
      title: "CAD Designer / Drafter",
      summary: "Convert design requirements into clear, accurate drawings or models that others can review, build, or manufacture.",
      focus: "CAD work starts with understanding the brief and its constraints. Designers maintain dimensions, units, file organization, and revision history, then coordinate reviews so that drawings or models communicate intent accurately.",
      responsibilities: [
        "Clarify dimensions, materials, tolerances, standards, and deliverable formats.",
        "Create and revise technical drawings or parametric 3D models.",
        "Check geometry, dimensions, annotations, and drawing consistency.",
        "Organize files and communicate revisions with project stakeholders."
      ],
      workflow: [
        { title: "Review the brief", detail: "Confirm requirements, source measurements, units, constraints, and who will use the deliverable." },
        { title: "Create the model or drawing", detail: "Set up a clear coordinate system, layers or features, dimensions, and reusable references." },
        { title: "Check and review", detail: "Inspect geometry and annotations, compare against requirements, and request a technical review." },
        { title: "Revise and deliver", detail: "Apply approved feedback, update revision records, and export the agreed formats." }
      ],
      tools: ["AutoCAD", "FreeCAD", "Technical drawing standards", "Measurement and dimensioning", "Revision control"],
      preparation: [
        { title: "Practice drawing fundamentals", detail: "Study scale, orthographic views, dimensioning, units, and technical drawing conventions." },
        { title: "Build a sample portfolio", detail: "Show a few original models or drawings with clear dimensions and a short design explanation." },
        { title: "Learn review habits", detail: "Check constraints systematically, use descriptive file versions, and respond clearly to markups." }
      ]
    }
  };

  const careerIntro = document.querySelector(".career-intro");
  const careerGrid = document.querySelector(".career-grid");
  const careerDetailView = document.querySelector("#career-detail-view");
  const careerTitle = document.querySelector("#career-detail-title");
  let lastCareerLink = null;

  function fillList(element, items) {
    element.replaceChildren(...items.map((item) => {
      const listItem = document.createElement("li");
      if (typeof item === "string") {
        listItem.textContent = item;
      } else {
        const title = document.createElement("strong");
        const detail = document.createElement("span");
        title.textContent = item.title;
        detail.textContent = item.detail;
        listItem.append(title, detail);
      }
      return listItem;
    }));
  }

  function showCareerProfile(profile) {
    document.querySelector("#career-detail-index").textContent = profile.index;
    careerTitle.textContent = profile.title;
    document.querySelector("#career-detail-summary").textContent = profile.summary;
    document.querySelector("#career-detail-focus").textContent = profile.focus;
    fillList(document.querySelector("#career-responsibilities"), profile.responsibilities);
    fillList(document.querySelector("#career-workflow"), profile.workflow);
    fillList(document.querySelector("#career-preparation"), profile.preparation);

    const tools = document.querySelector("#career-tools");
    tools.replaceChildren(...profile.tools.map((tool) => {
      const tag = document.createElement("span");
      tag.textContent = tool;
      return tag;
    }));

    careerIntro.hidden = true;
    careerGrid.hidden = true;
    careerDetailView.hidden = false;
    careerTitle.focus({ preventScroll: true });
    careerDetailView.scrollIntoView({
      behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth",
      block: "start"
    });
  }

  document.querySelectorAll(".career-card-link").forEach((link) => {
    link.addEventListener("click", (event) => {
      event.preventDefault();
      const profile = careerProfiles[link.dataset.career];
      if (!profile) {
        console.error(`Missing career profile: ${link.dataset.career}`);
        return;
      }
      lastCareerLink = link;
      showCareerProfile(profile);
    });
  });

  document.querySelector(".career-back").addEventListener("click", (event) => {
    event.preventDefault();
    careerDetailView.hidden = true;
    careerIntro.hidden = false;
    careerGrid.hidden = false;
    if (lastCareerLink) {
      lastCareerLink.focus({ preventScroll: true });
    }
    careerGrid.scrollIntoView({
      behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth",
      block: "start"
    });
  });

  document.querySelector("#current-year").textContent = new Date().getFullYear();
});
