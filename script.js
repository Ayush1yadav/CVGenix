document.addEventListener('DOMContentLoaded', () => {
    // Current Application State
    let cvData = {
        design: { accent: '#2563eb', fontSize: '15', bodyFont: "'Inter', sans-serif", nameWeight: '700' },
        personal: { fullName: '', jobTitle: '', email: '', phone: '', address: '', website: '', photo: '' },
        summary: '',
        experiences: [],
        educations: [],
        projects: [],
        skills: ''
    };

    // DOM Elements Mapping
    const inputs = {
        designAccent: document.getElementById('designAccent'),
        designFontSize: document.getElementById('designFontSize'),
        designBodyFont: document.getElementById('designBodyFont'),
        designNameWeight: document.getElementById('designNameWeight'),
        fullName: document.getElementById('fullName'),
        jobTitle: document.getElementById('jobTitle'),
        email: document.getElementById('email'),
        phone: document.getElementById('phone'),
        address: document.getElementById('address'),
        website: document.getElementById('website'),
        summary: document.getElementById('summary'),
        skills: document.getElementById('skills')
    };

    const previews = {
        photo: document.getElementById('previewPhoto'),
        fullName: document.getElementById('previewName'),
        jobTitle: document.getElementById('previewTitle'),
        email: document.getElementById('previewEmail'),
        phone: document.getElementById('previewPhone'),
        address: document.getElementById('previewAddress'),
        website: document.getElementById('previewWebsite'),
        summary: document.getElementById('previewSummary'),
        skills: document.getElementById('previewSkills'),
        experienceList: document.getElementById('previewExperienceList'),
        educationList: document.getElementById('previewEducationList'),
        projectList: document.getElementById('previewProjectList')
    };

    const containers = {
        experience: document.getElementById('experienceList'),
        education: document.getElementById('educationList'),
        project: document.getElementById('projectList')
    };

    // Initialization Sequence
    initTheme();
    loadData();
    setupEventListeners();
    updateFullPreview();

    // Core Event Listeners
    function setupEventListeners() {
        // Theme Toggle
        document.getElementById('themeToggle').addEventListener('click', toggleTheme);
        
        // Photo Upload Listener
        const profilePhotoInput = document.getElementById('profilePhoto');
        if (profilePhotoInput) {
            profilePhotoInput.addEventListener('change', (e) => {
                const file = e.target.files[0];
                if (file) {
                    if (file.size > 2 * 1024 * 1024) {
                        alert("Photo is too large. Please select an image under 2MB.");
                        profilePhotoInput.value = "";
                        return;
                    }
                    const reader = new FileReader();
                    reader.onload = function(event) {
                        cvData.personal.photo = event.target.result;
                        saveData();
                        updateStaticPreview('photo');
                    };
                    reader.readAsDataURL(file);
                }
            });
        }

        // Static Inputs Event Listeners
        Object.keys(inputs).forEach(key => {
            if (inputs[key]) {
                inputs[key].addEventListener('input', (e) => {
                    const val = e.target.value;
                    if (key === 'designFontSize') {
                        document.getElementById('fontSizeDisplay').textContent = val;
                    }
                    if (key.startsWith('design')) {
                        const dKey = key.replace('design', '');
                        cvData.design[dKey.charAt(0).toLowerCase() + dKey.slice(1)] = val;
                    } else if (key === 'summary' || key === 'skills') {
                        cvData[key] = val;
                    } else {
                        cvData.personal[key] = val;
                    }
                    saveData();
                    updateStaticPreview(key);
                });
            }
        });

        // Dynamic Add Buttons
        document.getElementById('addExperience').addEventListener('click', () => addDynamicItem('experiences'));
        document.getElementById('addEducation').addEventListener('click', () => addDynamicItem('educations'));
        document.getElementById('addProject').addEventListener('click', () => addDynamicItem('projects'));

        // PDF Download
        document.getElementById('downloadBtn').addEventListener('click', downloadPDF);
    }

    // --- Theme Management ---
    function initTheme() {
        const isDark = localStorage.getItem('cvgenix-theme') === 'dark';
        if (isDark) {
            document.body.classList.add('dark-mode');
            document.querySelector('#themeToggle i').className = 'ri-sun-line';
        }
    }

    function toggleTheme() {
        const body = document.body;
        body.classList.toggle('dark-mode');
        const isDark = body.classList.contains('dark-mode');
        
        document.querySelector('#themeToggle i').className = isDark ? 'ri-sun-line' : 'ri-moon-line';
        localStorage.setItem('cvgenix-theme', isDark ? 'dark' : 'light');
    }

    // --- Dynamic Items (Experiences, Educations, Projects) ---
    const templates = {
        experiences: () => ({ id: generateId(), role: '', company: '', duration: '', desc: '' }),
        educations: () => ({ id: generateId(), degree: '', institution: '', year: '', desc: '' }),
        projects: () => ({ id: generateId(), name: '', link: '', desc: '' })
    };

    function generateId() {
        return Math.random().toString(36).substring(2, 9);
    }

    function addDynamicItem(type) {
        cvData[type].push(templates[type]());
        saveData();
        renderDynamicForm(type);
        updateDynamicPreview(type);
    }

    function removeDynamicItem(type, id) {
        cvData[type] = cvData[type].filter(item => item.id !== id);
        saveData();
        renderDynamicForm(type);
        updateDynamicPreview(type);
    }

    function handleDynamicInput(type, id, field, value) {
        const item = cvData[type].find(i => i.id === id);
        if (item) {
            item[field] = value;
            saveData();
            updateDynamicPreview(type);
        }
    }

    // Form Renderer for Dynamic sections
    function renderDynamicForm(type) {
        const container = containers[type.replace('s', '')]; 
        const targetData = cvData[type];
        
        container.innerHTML = '';

        targetData.forEach(item => {
            const div = document.createElement('div');
            div.className = 'dynamic-item slide-in';
            
            let html = `<button type="button" class="btn btn-danger remove-btn" title="Remove"><i class="ri-delete-bin-line"></i></button><div class="input-grid">`;
            
            if (type === 'experiences') {
                html += `
                    <div class="input-field"><label>Job Title</label><input type="text" data-field="role" value="${item.role}" placeholder="e.g. Frontend Developer"></div>
                    <div class="input-field"><label>Company</label><input type="text" data-field="company" value="${item.company}" placeholder="e.g. Google"></div>
                    <div class="input-field" style="grid-column: span 2"><label>Duration</label><input type="text" data-field="duration" value="${item.duration}" placeholder="e.g. Jan 2020 - Present"></div>
                    <div class="input-field" style="grid-column: span 2"><label>Description</label><textarea data-field="desc" rows="3" placeholder="Describe your responsibilities...">${item.desc}</textarea></div>
                `;
            } else if (type === 'educations') {
                html += `
                    <div class="input-field"><label>Degree / Certificate</label><input type="text" data-field="degree" value="${item.degree}" placeholder="e.g. B.S. in Computer Science"></div>
                    <div class="input-field"><label>Institution</label><input type="text" data-field="institution" value="${item.institution}" placeholder="e.g. MIT"></div>
                    <div class="input-field" style="grid-column: span 2"><label>Year</label><input type="text" data-field="year" value="${item.year}" placeholder="e.g. 2018 - 2022"></div>
                    <div class="input-field" style="grid-column: span 2"><label>Details</label><input type="text" data-field="desc" value="${item.desc}" placeholder="GPA, Honors, Coursework..."></div>
                `;
            } else if (type === 'projects') {
                html += `
                    <div class="input-field"><label>Project Name</label><input type="text" data-field="name" value="${item.name}" placeholder="e.g. Portfolio Website"></div>
                    <div class="input-field"><label>Link / URL</label><input type="text" data-field="link" value="${item.link}" placeholder="e.g. github.com/user/project"></div>
                    <div class="input-field" style="grid-column: span 2"><label>Description</label><textarea data-field="desc" rows="2" placeholder="What did you build and which technologies?">${item.desc}</textarea></div>
                `;
            }
            html += `</div>`;
            div.innerHTML = html;

            // Bind Remove Button
            div.querySelector('.remove-btn').addEventListener('click', () => removeDynamicItem(type, item.id));
            
            // Bind Input Events
            div.querySelectorAll('input, textarea').forEach(el => {
                el.addEventListener('input', (e) => {
                    handleDynamicInput(type, item.id, e.target.dataset.field, e.target.value);
                });
            });

            container.appendChild(div);
        });
    }

    // --- Preview Updaters ---

    function updateStaticPreview(key) {
        const { personal, summary, skills, design } = cvData;

        if (key.startsWith('design')) {
            const root = document.getElementById('resumePreview');
            root.style.setProperty('--resume-accent', design.accent);
            root.style.setProperty('--resume-font-size', `${design.fontSize}px`);
            root.style.setProperty('--resume-font-family', design.bodyFont);
            root.style.setProperty('--resume-name-weight', design.nameWeight);
            return;
        }

        if (key === 'photo') {
            if (personal.photo) {
                previews.photo.src = personal.photo;
                previews.photo.style.display = 'block';
            } else {
                previews.photo.style.display = 'none';
                previews.photo.src = '';
            }
        } else if (key === 'fullName') {
            previews.fullName.textContent = personal.fullName || 'Your Name';
        } else if (key === 'jobTitle') {
            previews.jobTitle.textContent = personal.jobTitle || 'Professional Title';
        } else if (key === 'email') {
            previews.email.innerHTML = personal.email ? `<i class="ri-mail-fill"></i> ${personal.email}` : '';
            previews.email.style.display = personal.email ? 'flex' : 'none';
        } else if (key === 'phone') {
            previews.phone.innerHTML = personal.phone ? `<i class="ri-phone-fill"></i> ${personal.phone}` : '';
            previews.phone.style.display = personal.phone ? 'flex' : 'none';
        } else if (key === 'address') {
            previews.address.innerHTML = personal.address ? `<i class="ri-map-pin-fill"></i> ${personal.address}` : '';
            previews.address.style.display = personal.address ? 'flex' : 'none';
        } else if (key === 'website') {
            previews.website.innerHTML = personal.website ? `<i class="ri-links-fill"></i> ${personal.website}` : '';
            previews.website.style.display = personal.website ? 'flex' : 'none';
        } else if (key === 'summary') {
            previews.summary.textContent = summary || 'Your professional summary will appear here.';
            document.getElementById('previewSummarySection').style.display = summary.trim() ? 'block' : 'none';
        } else if (key === 'skills') {
            if (skills.trim()) {
                const arr = skills.split(',').map(s => s.trim()).filter(Boolean);
                previews.skills.innerHTML = arr.map(s => `<span class="skill-tag">${s}</span>`).join('');
                document.getElementById('previewSkillSection').style.display = 'block';
            } else {
                previews.skills.innerHTML = '';
                document.getElementById('previewSkillSection').style.display = 'none';
            }
        }
    }

    function updateDynamicPreview(type) {
        const data = cvData[type];
        let html = '';

        if (type === 'experiences') {
            data.forEach(item => {
                html += `
                    <div class="resume-item">
                        <div class="resume-item-header">
                            <div>
                                <div class="resume-item-title">${item.role || 'Job Title'}</div>
                                <div class="resume-item-subtitle">${item.company || 'Company Name'}</div>
                            </div>
                            <div class="resume-item-date">${item.duration || 'Duration'}</div>
                        </div>
                        <div class="resume-item-desc">${item.desc.replace(/\\n/g, '<br>') || ''}</div>
                    </div>
                `;
            });
            previews.experienceList.innerHTML = html;
            document.getElementById('previewExperienceSection').style.display = data.length > 0 ? 'block' : 'none';
        } else if (type === 'educations') {
            data.forEach(item => {
                html += `
                    <div class="resume-item">
                        <div class="resume-item-header">
                            <div>
                                <div class="resume-item-title">${item.degree || 'Degree'}</div>
                                <div class="resume-item-subtitle">${item.institution || 'Institution'}</div>
                            </div>
                            <div class="resume-item-date">${item.year || 'Year'}</div>
                        </div>
                        <div class="resume-item-desc">${item.desc || ''}</div>
                    </div>
                `;
            });
            previews.educationList.innerHTML = html;
            document.getElementById('previewEducationSection').style.display = data.length > 0 ? 'block' : 'none';
        } else if (type === 'projects') {
            data.forEach(item => {
                html += `
                    <div class="resume-item">
                        <div class="resume-item-header">
                            <div>
                                <div class="resume-item-title">${item.name || 'Project Name'}</div>
                                ${item.link ? `<div class="resume-item-subtitle" style="text-transform:none; letter-spacing:0; font-size:0.85rem;">${item.link}</div>` : ''}
                            </div>
                        </div>
                        <div class="resume-item-desc">${item.desc.replace(/\\n/g, '<br>') || ''}</div>
                    </div>
                `;
            });
            previews.projectList.innerHTML = html;
            document.getElementById('previewProjectSection').style.display = data.length > 0 ? 'block' : 'none';
        }
    }

    function updateFullPreview() {
        // Hydrate inputs
        if (cvData.design) {
            if (inputs.designAccent) inputs.designAccent.value = cvData.design.accent;
            if (inputs.designFontSize) {
                 inputs.designFontSize.value = cvData.design.fontSize;
                 document.getElementById('fontSizeDisplay').textContent = cvData.design.fontSize;
            }
            if (inputs.designBodyFont) inputs.designBodyFont.value = cvData.design.bodyFont;
            if (inputs.designNameWeight) inputs.designNameWeight.value = cvData.design.nameWeight;
        }
        Object.keys(cvData.personal).forEach(k => {
            if (inputs[k]) inputs[k].value = cvData.personal[k];
        });
        inputs.summary.value = cvData.summary;
        inputs.skills.value = cvData.skills;

        // Force preview update
        updateStaticPreview('designAll');
        updateStaticPreview('photo');
        Object.keys(inputs).forEach(key => updateStaticPreview(key));
        updateDynamicPreview('experiences');
        updateDynamicPreview('educations');
        updateDynamicPreview('projects');

        // Form rendering
        renderDynamicForm('experiences');
        renderDynamicForm('educations');
        renderDynamicForm('projects');
    }

    // --- State Persistence ---
    function saveData() {
        localStorage.setItem('cvgenix-data', JSON.stringify(cvData));
    }

    function loadData() {
        const stored = localStorage.getItem('cvgenix-data');
        if (stored) {
            try {
                const parsed = JSON.parse(stored);
                cvData = { ...cvData, ...parsed };
                // Ensure arrays and design map cleanly
                if (!cvData.design) cvData.design = { accent: '#2563eb', fontSize: '15', bodyFont: "'Inter', sans-serif", nameWeight: '700' };
                if (!Array.isArray(cvData.experiences)) cvData.experiences = [];
                if (!Array.isArray(cvData.educations)) cvData.educations = [];
                if (!Array.isArray(cvData.projects)) cvData.projects = [];
            } catch (e) {
                console.error('Failed to parse saved CV data:', e);
            }
        }
    }

    // --- PDF Export Logic ---
    function downloadPDF() {
        const btn = document.getElementById('downloadBtn');
        const originalText = btn.innerHTML;
        btn.innerHTML = `<i class="ri-loader-4-line ri-spin"></i> Generating...`;
        btn.disabled = true;

        const printElement = document.getElementById('resumePreview');
        
        // Define clean filename
        const namePart = cvData.personal.fullName.trim() ? cvData.personal.fullName.replace(/\\s+/g, '_') : 'My';
        const filename = `${namePart}_Resume.pdf`;

        // Opt for html2pdf
        const opt = {
            margin:       0,
            filename:     filename,
            image:        { type: 'jpeg', quality: 1.0 },
            html2canvas:  { scale: 2, useCORS: true },
            jsPDF:        { unit: 'mm', format: 'a4', orientation: 'portrait' }
        };

        // Slight delay to allow UI to render spinner
        setTimeout(() => {
            html2pdf().set(opt).from(printElement).save().then(() => {
                btn.innerHTML = originalText;
                btn.disabled = false;
            }).catch(err => {
                console.error("PDF generation error:", err);
                btn.innerHTML = originalText;
                btn.disabled = false;
                alert('An error occurred while generating the PDF. Please try again.');
            });
        }, 300);
    }
});
