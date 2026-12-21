// Each entry points at /skills/<id>/SKILL.md, which holds the skill itself.
const skills = [
  {
    "id": "code-debugger",
    "title": "Code Debugger",
    "category": "coding",
    "summary": "Debug one verified step at a time, from evidence to root cause."
  },
  {
    "id": "code-review",
    "title": "Code Review",
    "category": "coding",
    "summary": "A thorough review that leads with what would break."
  },
  {
    "id": "crisp-email",
    "title": "Crisp Email",
    "category": "writing",
    "summary": "Short, clear emails with one ask and an obvious next step."
  },
  {
    "id": "rewrite-for-clarity",
    "title": "Rewrite for Clarity",
    "category": "writing",
    "summary": "Tighten a draft without losing its meaning or voice."
  },
  {
    "id": "meeting-minutes",
    "title": "Meeting Minutes",
    "category": "writing",
    "summary": "Turn a raw transcript into decisions, owners and next steps."
  },
  {
    "id": "research-brief",
    "title": "Research Brief",
    "category": "research",
    "summary": "A sourced overview of a topic, including where people disagree."
  },
  {
    "id": "devils-advocate",
    "title": "Devil's Advocate",
    "category": "thinking",
    "summary": "Pressure-test a decision before you commit to it."
  },
  {
    "id": "prd-outline",
    "title": "PRD Outline",
    "category": "product",
    "summary": "Take an initiative from a rough idea to an action-ready outline."
  },
  {
    "id": "roadmap-prioritization",
    "title": "Roadmap Prioritization",
    "category": "product",
    "summary": "Score competing initiatives and defend a top three."
  },
  {
    "id": "feedback-synthesis",
    "title": "Feedback Synthesis",
    "category": "product",
    "summary": "Find the themes in raw user feedback, with evidence."
  }
];

const list = document.getElementById('skills-list');
const overlay = document.getElementById('modal-overlay');
const modalCategory = document.getElementById('modal-category');
const modalTitle = document.getElementById('modal-title');
const modalContent = document.getElementById('modal-content');
const modalCopy = document.getElementById('modal-copy');
const modalDownload = document.getElementById('modal-download');
const chips = document.querySelectorAll('.chip');

const files = {};
let openId = null;
let opener = null;

function skillUrl(id) {
    return `/skills/${id}/SKILL.md`;
}

function loadSkill(id) {
    if (!files[id]) {
        files[id] = fetch(skillUrl(id)).then((response) => {
            if (!response.ok) throw new Error(`Skill ${id} returned ${response.status}`);
            return response.text();
        });
        files[id].catch(() => { delete files[id]; });
    }
    return files[id];
}

function flashLabel(button, text) {
    button.textContent = text;
    button.classList.add('copied');
    setTimeout(() => {
        button.textContent = 'Copy';
        button.classList.remove('copied');
    }, 1500);
}

async function copySkill(id, button) {
    try {
        await navigator.clipboard.writeText(await loadSkill(id));
        flashLabel(button, 'Copied');
    } catch (_error) {
        flashLabel(button, 'Failed');
    }
}

async function openModal(skill, trigger) {
    openId = skill.id;
    opener = trigger;
    modalCategory.textContent = skill.category;
    modalTitle.textContent = skill.title;
    modalContent.textContent = 'Loading';
    modalDownload.href = skillUrl(skill.id);
    overlay.classList.add('active');
    document.body.style.overflow = 'hidden';
    document.getElementById('modal-close').focus();
    let text;
    try {
        text = await loadSkill(skill.id);
    } catch (_error) {
        text = 'This skill could not be loaded. Try again in a moment.';
    }
    if (openId === skill.id) modalContent.textContent = text;
}

function closeModal() {
    if (!openId) return;
    overlay.classList.remove('active');
    document.body.style.overflow = '';
    openId = null;
    opener.focus();
}

function renderSkills(category) {
    list.replaceChildren(...skills
        .filter((skill) => category === 'all' || skill.category === category)
        .map((skill) => {
            const item = document.createElement('article');
            item.className = 'skill-item';
            item.innerHTML = `
                <h2 class="skill-title"><button type="button">${skill.title}</button></h2>
                <p class="skill-preview">${skill.summary}</p>
                <div class="skill-footer">
                    <span class="skill-category">${skill.category}</span>
                    <button type="button" class="copy-btn">Copy</button>
                </div>`;
            const title = item.querySelector('.skill-title button');
            const copy = item.querySelector('.copy-btn');
            item.addEventListener('click', () => openModal(skill, title));
            copy.addEventListener('click', (event) => {
                event.stopPropagation();
                copySkill(skill.id, copy);
            });
            return item;
        }));
}

chips.forEach((chip) => {
    chip.addEventListener('click', () => {
        chips.forEach((other) => other.classList.toggle('active', other === chip));
        renderSkills(chip.dataset.category);
    });
});

modalCopy.addEventListener('click', () => copySkill(openId, modalCopy));
document.getElementById('modal-close').addEventListener('click', closeModal);
overlay.addEventListener('click', (event) => {
    if (event.target === overlay) closeModal();
});
document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape') closeModal();
});

renderSkills('all');
