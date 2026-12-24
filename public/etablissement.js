function espRenderEtabAuth(mode){
  const isLogin = mode === 'login';
  document.getElementById('esp-etablissement').innerHTML = `
    <button class="esp-back" onclick="espBackToRoleSelect()">${icon('arrow-left')}Retour</button>
    <div class="esp-card" style="max-width:560px;margin:0 auto;">
      <div class="esp-title">${icon('school')}Espace Établissement</div>
      <p class="esp-sub">${isLogin ? "Connectez-vous avec l'e-mail et le mot de passe de votre établissement." : "Inscrivez votre établissement. L'inscription sera examinée par l'administrateur de la plateforme."}</p>
      <div id="esp-etab-error"></div>
      ${isLogin ? `
        <div class="esp-field" style="margin-bottom:12px;"><label>E-mail</label><input type="email" id="esp-etab-email" placeholder="contact@etablissement.ci"></div>
        <div class="esp-field" style="margin-bottom:8px;"><label>Mot de passe</label><input type="password" id="esp-etab-pass" onkeydown="if(event.key==='Enter')espEtabLogin()"></div>
        <p style="margin:0 0 14px;font-size:12.5px;"><span class="esp-toggle-link" onclick="espRenderForgotPassword('etablissement','esp-etablissement', () => espRenderEtabAuth('login'))" role="button" tabindex="0" onkeydown="espActivateOnKeydown(event)">Mot de passe oublié ?</span></p>
        <button class="esp-btn esp-btn-primary" onclick="espEtabLogin()">Se connecter</button>
        <p style="margin-top:14px;font-size:13px;">Pas encore inscrit ? <span class="esp-infobulle" onmouseenter="espInfobulleRouvrir(this)" onfocusin="espInfobulleRouvrir(this)"><span class="esp-toggle-link" onclick="espRenderEtabAuth('register')" role="button" tabindex="0" onkeydown="espActivateOnKeydown(event)" aria-describedby="esp-ib-inscription">Inscrire mon établissement</span><button type="button" class="esp-infobulle-btn" aria-label="Information sur l'inscription" aria-expanded="false" aria-controls="esp-ib-inscription" onclick="espInfobulleBascule(this)">i</button><span class="esp-infobulle-bulle" role="tooltip" id="esp-ib-inscription">Vérifiez d'abord si votre établissement n'est pas déjà inscrit. Si c'est le cas, procédez plutôt à une récupération.</span></span></p>
        <p style="margin-top:6px;font-size:13px;">Votre établissement a reçu un code de récupération ? <span class="esp-infobulle" onmouseenter="espInfobulleRouvrir(this)" onfocusin="espInfobulleRouvrir(this)"><span class="esp-toggle-link" onclick="espRenderEtabClaim()" role="button" tabindex="0" onkeydown="espActivateOnKeydown(event)" aria-describedby="esp-ib-recuperation">Récupérer mon compte</span><button type="button" class="esp-infobulle-btn" aria-label="Information sur la récupération" aria-expanded="false" aria-controls="esp-ib-recuperation" onclick="espInfobulleBascule(this)">i</button><span class="esp-infobulle-bulle" role="tooltip" id="esp-ib-recuperation">Votre établissement est pré-inscrit. Si vous n'avez pas le code de récupération, appelez le support au 07 87 63 34 81.</span></span></p>
      ` : `
        <div class="esp-field-row">
          <div class="esp-field">
            <label>Nom de l'établissement</label>
            <input type="text" id="esp-etab-nom">
            <div id="esp-etab-nom-doublon-warning" class="esp-etab-doublon-warning" style="display:none;"></div>
          </div>
          <div class="esp-field"><label>Catégorie d'enseignement</label>
            <select id="esp-etab-categorie" onchange="espEtabToggleSousCategorie();espEtabResetFiliereRows();">
              <option value="technique">Enseignement technique et formation professionnelle</option>
              <option value="superieur">Enseignement supérieur</option>
              <option value="general">Enseignement général</option>
            </select>
          </div>
        </div>
        <div class="esp-field-row">
          <div class="esp-field" id="esp-etab-souscategorie-field" style="display:none;">
            <label>Sous-catégorie</label>
            <select id="esp-etab-sous-categorie">
              <option value="universite">Université</option>
              <option value="grande_ecole">Grande école</option>
            </select>
          </div>
          <div class="esp-field"><label>Secteur</label>
            <select id="esp-etab-secteur">
              <option value="public">Public</option>
              <option value="prive">Privé</option>
            </select>
          </div>
        </div>
        <div class="esp-field-row">
          <div class="esp-field"><label>Région</label>
            <select id="esp-etab-region" onchange="espEtabUpdateVilleOptions()">
              ${espRegionsListe().map(r => `<option value="${escapeHtml(r)}">${escapeHtml(r)}</option>`).join('')}
            </select>
          </div>
          <div class="esp-field"><label>Ville</label>
            <select id="esp-etab-ville" onchange="espEtabToggleVilleAutre()"></select>
          </div>
        </div>
        <div class="esp-field-row" id="esp-etab-ville-autre-row" style="display:none;">
          <div class="esp-field"><label>Précisez la ville</label><input type="text" id="esp-etab-ville-autre"></div>
        </div>
        <div class="esp-field-row">
          <div class="esp-field"><label>Quartier</label><input type="text" id="esp-etab-quartier" placeholder="Facultatif"></div>
          <div class="esp-field"><label>Nom du responsable</label><input type="text" id="esp-etab-resp"></div>
        </div>
        <div class="esp-field"><label>Téléphone du responsable</label><input type="tel" id="esp-etab-resp-tel" placeholder="Optionnel — usage interne, jamais public"></div>
        <div class="esp-field-row">
          <div class="esp-field"><label>Téléphone</label><input type="tel" id="esp-etab-tel"></div>
          <div class="esp-field"><label>E-mail</label><input type="email" id="esp-etab-email2"></div>
        </div>
        <div class="esp-field-row">
          <div class="esp-field"><label>Téléphone 2</label><input type="tel" id="esp-etab-tel2" placeholder="Optionnel"></div>
          <div class="esp-field"><label>Téléphone 3</label><input type="tel" id="esp-etab-tel3" placeholder="Optionnel"></div>
        </div>
        <div class="esp-field"><label>Site web</label><input type="text" id="esp-etab-siteweb" placeholder="Optionnel"></div>
        <div class="esp-field-row">
          <div class="esp-field"><label for="esp-etab-pass2">Mot de passe</label><input type="password" id="esp-etab-pass2" autocomplete="new-password" oninput="espMdpIndicateurMaj(this)" aria-describedby="esp-etab-pass2-longueur">${espMdpIndicateurHtml('esp-etab-pass2')}</div>
          <div class="esp-field"><label for="esp-etab-pass2-confirm">Confirmer le mot de passe</label><input type="password" id="esp-etab-pass2-confirm" autocomplete="new-password"></div>
        </div>
        <p style="margin:0 0 14px;font-size:12.5px;"><label style="display:inline-flex;gap:6px;align-items:center;cursor:pointer;"><input type="checkbox" id="esp-etab-pass2-afficher" onchange="espEtabRegisterAfficherPass(this.checked)">Afficher les mots de passe</label></p>
        <div class="esp-field" style="margin-bottom:8px;">
          <label>Filières proposées (jusqu'à ${ESP_ETAB_FILIERES_MAX}, avec diplôme préparé)</label>
        </div>
        <div id="esp-etab-filieres-rows"></div>
        <p style="margin:6px 0 14px;">
          <button type="button" class="esp-btn" id="esp-etab-add-filiere-btn" onclick="espEtabAddFiliereRow()">+ Ajouter une filière</button>
        </p>
        <div class="esp-field" style="margin-bottom:8px;">
          <label>Logo de l'établissement (facultatif)</label>
        </div>
        <div id="esp-etab-logo-preview" class="esp-etab-photos-grid"></div>
        <input type="file" id="esp-etab-logo-input" accept="image/*" onchange="espEtabRegisterLogoChange(this)">
        <div id="esp-etab-logo-msg"></div>
        <div class="esp-field" style="margin:14px 0 8px;">
          <label id="esp-etab-photos-label">Photos de l'établissement (0/10)</label>
        </div>
        <div id="esp-etab-photos-preview" class="esp-etab-photos-grid"></div>
        <input type="file" id="esp-etab-photos-input" accept="image/*" multiple onchange="espEtabRegisterPhotosChange(this)">
        <div id="esp-etab-photos-msg"></div>
        <p style="margin:14px 0 14px;"></p>
        <button class="esp-btn esp-btn-primary" onclick="espEtabRegister()">Soumettre l'inscription</button>
        <p style="margin-top:14px;font-size:13px;">Déjà inscrit ? <span class="esp-toggle-link" onclick="espRenderEtabAuth('login')" role="button" tabindex="0" onkeydown="espActivateOnKeydown(event)">Se connecter</span></p>
      `}
    </div>
  `;
  if(!isLogin){
    _espEtabFiliereRowCount = 0;
    _espEtabRegisterPhotos = [];
    _espEtabRegisterLogo = null;
    clearTimeout(_espEtabNomDoublonTimer);
    const nomInput = document.getElementById('esp-etab-nom');
    if(nomInput){
      nomInput.addEventListener('input', espEtabNomDoublonCheck);
      // En quittant le champ : vérification immédiate, sans attendre la fin de la temporisation.
      nomInput.addEventListener('blur', () => {
        clearTimeout(_espEtabNomDoublonTimer);
        espEtabNomDoublonVerifier(nomInput.value.trim());
      });
    } else {
      console.error('[esp-etab] #esp-etab-nom introuvable au moment de l\'attachement du listener');
    }
    document.getElementById('esp-etab-filieres-rows').innerHTML = '';
    espEtabAddFiliereRow();
    espEtabAddFiliereRow();
    espEtabAddFiliereRow();
    espEtabUpdateVilleOptions();
    espEtabToggleSousCategorie();
  }
  espRefreshIcons();
}

// ---------------- Infobulles « i » de l'écran de connexion (inscription / récupération) ----------------
// Ordinateur : la bulle s'affiche au survol et au focus clavier du lien (CSS seul). Téléphone (pas
// de survol) : l'appui sur « i » ouvre/ferme la bulle (.ouverte) ; l'appui sur le lien garde son
// action. Échap ferme tout (.fermee masque aussi survol et focus) jusqu'au prochain survol/focus.
function espInfobulleBascule(btn){
  const box = btn.closest('.esp-infobulle');
  const ouvrir = !box.classList.contains('ouverte');
  espInfobulleFermerTout();
  box.classList.remove('fermee');
  box.classList.toggle('ouverte', ouvrir);
  btn.setAttribute('aria-expanded', ouvrir ? 'true' : 'false');
}
function espInfobulleFermerTout(){
  document.querySelectorAll('.esp-infobulle').forEach(box => {
    box.classList.remove('ouverte');
    const btn = box.querySelector('.esp-infobulle-btn');
    if(btn) btn.setAttribute('aria-expanded', 'false');
  });
}
function espInfobulleRouvrir(box){ box.classList.remove('fermee'); }
document.addEventListener('keydown', e => {
  if(e.key !== 'Escape') return;
  const boxes = document.querySelectorAll('.esp-infobulle');
  if(!boxes.length) return;
  espInfobulleFermerTout();
  boxes.forEach(box => box.classList.add('fermee'));
});
// Appui en dehors d'une infobulle : referme celle ouverte par « i ».
document.addEventListener('click', e => {
  if(!e.target.closest('.esp-infobulle')) espInfobulleFermerTout();
});

// ---------------- Vérification de doublon en temps réel (avertissement non bloquant) ----------------
// L'avertissement ne bloque rien côté navigateur : il propose l'écran « Récupérer mon
// établissement » (code reçu par courrier) et laisse poursuivre la saisie.
let _espEtabNomDoublonTimer = null;
function espEtabNomDoublonCheck(){
  clearTimeout(_espEtabNomDoublonTimer);
  const input = document.getElementById('esp-etab-nom');
  if(!input) return;
  const nom = input.value.trim();
  if(!nom){ espEtabNomDoublonVerifier(''); return; }
  _espEtabNomDoublonTimer = setTimeout(() => espEtabNomDoublonVerifier(nom), 500);
}
async function espEtabNomDoublonVerifier(nom){
  const warnEl = document.getElementById('esp-etab-nom-doublon-warning');
  if(!warnEl) return;
  if(!nom){ warnEl.style.display = 'none'; warnEl.textContent = ''; return; }
  let doublon = false;
  try { doublon = await espEtabVerifierDoublonRPC(nom); } catch(e){ console.error('espEtabNomDoublonVerifier:', e); return; }
  // Le nom a pu changer pendant l'appel réseau : on ignore une réponse devenue obsolète.
  const input = document.getElementById('esp-etab-nom');
  if(!input || input.value.trim() !== nom) return;
  if(doublon){
    warnEl.innerHTML = espEtabDoublonAvertissementHtml();
    warnEl.style.display = '';
    espRefreshIcons();
  } else {
    warnEl.style.display = 'none';
    warnEl.textContent = '';
  }
}
function espEtabDoublonAvertissementHtml(){
  return icon('triangle-alert') + "Un établissement porte déjà ce nom. Si c'est le vôtre, ne le réinscrivez pas : "
    + `<span class="esp-toggle-link" onclick="espEtabDoublonVersRecuperation()" role="button" tabindex="0" onkeydown="espActivateOnKeydown(event)">${ESP_ETAB_CLAIM_BOUTON}</span>`
    + " avec le code reçu par courrier (ou connectez-vous s'il est déjà récupéré). Sinon, précisez le nom (par exemple avec la ville ou le quartier) et poursuivez l'inscription.";
}
// Ouvre l'écran de récupération avec le nom déjà saisi (la recherche de fiche se fait sur ville + nom).
function espEtabDoublonVersRecuperation(){
  const input = document.getElementById('esp-etab-nom');
  const nom = input ? input.value.trim() : '';
  espRenderEtabClaim();
  const claimNom = document.getElementById('esp-etab-claim-nom');
  if(claimNom && nom){ claimNom.value = nom; espEtabClaimMajFiches(); }
}
function espEtabRegisterAfficherPass(afficher){
  ['esp-etab-pass2', 'esp-etab-pass2-confirm'].forEach(id => {
    const el = document.getElementById(id);
    if(el) el.type = afficher ? 'text' : 'password';
  });
}

// ---------------- Catégorie / Sous-catégorie (Sous-catégorie visible seulement si Enseignement supérieur) ----------------
function espEtabToggleSousCategorie(){
  const catSelect = document.getElementById('esp-etab-categorie');
  const field = document.getElementById('esp-etab-souscategorie-field');
  if(!catSelect || !field) return;
  field.style.display = catSelect.value === 'superieur' ? '' : 'none';
}

// ---------------- Région / Ville (Ville dépend de la Région choisie, + option "Autre") ----------------
function espEtabUpdateVilleOptions(){
  const regionSelect = document.getElementById('esp-etab-region');
  const villeSelect = document.getElementById('esp-etab-ville');
  if(!regionSelect || !villeSelect) return;
  const villes = espVillesPourRegion(regionSelect.value);
  villeSelect.innerHTML = villes.map(v => `<option value="${escapeHtml(v)}">${escapeHtml(v)}</option>`).join('')
    + '<option value="__autre__">Autre (préciser)</option>';
  espEtabToggleVilleAutre();
}
function espEtabToggleVilleAutre(){
  const villeSelect = document.getElementById('esp-etab-ville');
  const row = document.getElementById('esp-etab-ville-autre-row');
  if(!villeSelect || !row) return;
  row.style.display = villeSelect.value === '__autre__' ? '' : 'none';
}

// Nombre maximum de filières d'un établissement : inscription et tableau de bord.
// Le serveur applique la même limite (etablissement_add_filiere_v2).
const ESP_ETAB_FILIERES_MAX = 15;

// ---------------- Filières proposées dès l'inscription (jusqu'à ESP_ETAB_FILIERES_MAX) ----------------
// Enseignement général : Cycle -> Diplôme en menus déroulants dépendants (+ "Autre" texte
// libre chacun, cf. ESP_GENERAL_* dans utils.js). Autres catégories (technique, supérieur) :
// nom + diplôme en texte libre, inchangé.
let _espEtabFiliereRowCount = 0;
function espEtabCurrentFiliereMode(){
  const catSelect = document.getElementById('esp-etab-categorie');
  return catSelect && catSelect.value === 'general' ? 'general' : 'libre';
}
function espEtabFiliereCycleOptionsHtml(){
  return ESP_GENERAL_CYCLES.map(c => `<option value="${escapeHtml(c)}">${escapeHtml(c)}</option>`).join('')
    + `<option value="${ESP_GENERAL_AUTRE}">Autre (préciser)</option>`;
}
function espEtabFiliereRowGeneralHtml(idx){
  return `
    <div class="esp-field">
      <select class="esp-etab-filiere-cycle" id="esp-etab-filiere-cycle-${idx}" onchange="espEtabFiliereCycleChange(${idx})">
        <option value="">Cycle...</option>
        ${espEtabFiliereCycleOptionsHtml()}
      </select>
      <input type="text" class="esp-etab-filiere-cycle-autre" id="esp-etab-filiere-cycle-autre-${idx}" placeholder="Précisez le cycle" style="display:none;margin-top:6px;">
    </div>
    <div class="esp-field">
      <select class="esp-etab-filiere-diplome" id="esp-etab-filiere-diplome-select-${idx}" onchange="espEtabFiliereDiplomeChange(${idx})">
        <option value="">Diplôme...</option>
      </select>
      <input type="text" class="esp-etab-filiere-diplome-autre" id="esp-etab-filiere-diplome-autre-${idx}" placeholder="Précisez le diplôme" style="display:none;margin-top:6px;">
    </div>
  `;
}
function espEtabFiliereRowLibreHtml(){
  return `
    <div class="esp-field"><input type="text" class="esp-etab-filiere-nom" placeholder="Nom de la filière"></div>
    <div class="esp-field"><input type="text" class="esp-etab-filiere-diplome" placeholder="Diplôme préparé (Ex : CAP, BT, BTS, Licence...)"></div>
  `;
}
function espEtabAddFiliereRow(){
  if(_espEtabFiliereRowCount >= ESP_ETAB_FILIERES_MAX) return;
  _espEtabFiliereRowCount++;
  const idx = _espEtabFiliereRowCount;
  const container = document.getElementById('esp-etab-filieres-rows');
  const row = document.createElement('div');
  row.className = 'esp-field-row esp-etab-filiere-row';
  row.id = 'esp-etab-filiere-row-' + idx;
  const fieldsHtml = espEtabCurrentFiliereMode() === 'general' ? espEtabFiliereRowGeneralHtml(idx) : espEtabFiliereRowLibreHtml();
  row.innerHTML = fieldsHtml + `
    <button type="button" class="esp-btn" style="padding:4px 10px;font-size:12px;align-self:center;" onclick="espEtabRemoveFiliereRow(${idx})" title="Retirer cette filière">${icon('x')}</button>
  `;
  container.appendChild(row);
  const addBtn = document.getElementById('esp-etab-add-filiere-btn');
  if(addBtn) addBtn.style.display = _espEtabFiliereRowCount >= ESP_ETAB_FILIERES_MAX ? 'none' : '';
  espRefreshIcons();
}
function espEtabRemoveFiliereRow(idx){
  const row = document.getElementById('esp-etab-filiere-row-' + idx);
  if(row) row.remove();
  const addBtn = document.getElementById('esp-etab-add-filiere-btn');
  if(addBtn) addBtn.style.display = '';
}
// Catégorie changée après coup : les lignes déjà saisies ne correspondent plus forcément
// au bon mode de saisie (texte libre <-> Cycle/Diplôme) — on repart de 3 lignes vides,
// comme le fait déjà le changement de Région pour la Ville.
function espEtabResetFiliereRows(){
  const container = document.getElementById('esp-etab-filieres-rows');
  if(!container) return;
  container.innerHTML = '';
  _espEtabFiliereRowCount = 0;
  espEtabAddFiliereRow();
  espEtabAddFiliereRow();
  espEtabAddFiliereRow();
}
function espEtabFiliereCycleChange(idx){
  const cycleSelect = document.getElementById('esp-etab-filiere-cycle-' + idx);
  const cycleAutre = document.getElementById('esp-etab-filiere-cycle-autre-' + idx);
  const diplomeSelect = document.getElementById('esp-etab-filiere-diplome-select-' + idx);
  const diplomeAutre = document.getElementById('esp-etab-filiere-diplome-autre-' + idx);
  if(!cycleSelect || !diplomeSelect) return;
  const cycle = cycleSelect.value;
  if(cycleAutre) cycleAutre.style.display = cycle === ESP_GENERAL_AUTRE ? '' : 'none';
  const diplomes = cycle === ESP_GENERAL_AUTRE ? [] : espGeneralDiplomesPourCycle(cycle);
  diplomeSelect.innerHTML = '<option value="">Diplôme...</option>'
    + diplomes.map(d => `<option value="${escapeHtml(d)}">${escapeHtml(d)}</option>`).join('')
    + `<option value="${ESP_GENERAL_AUTRE}">Autre (préciser)</option>`;
  if(diplomeAutre) diplomeAutre.style.display = 'none';
}
function espEtabFiliereDiplomeChange(idx){
  const diplomeSelect = document.getElementById('esp-etab-filiere-diplome-select-' + idx);
  const diplomeAutre = document.getElementById('esp-etab-filiere-diplome-autre-' + idx);
  if(!diplomeSelect || !diplomeAutre) return;
  diplomeAutre.style.display = diplomeSelect.value === ESP_GENERAL_AUTRE ? '' : 'none';
}
// Lit une ligne de filière (formulaire d'inscription) selon le mode courant et renvoie
// {nom, diplome} ou null si incomplète — nom = Cycle, diplome = Diplôme en mode "general".
function espEtabReadFiliereRow(row, mode){
  if(mode === 'general'){
    const cycleSelect = row.querySelector('.esp-etab-filiere-cycle');
    const diplomeSelect = row.querySelector('.esp-etab-filiere-diplome');
    if(!cycleSelect || !diplomeSelect) return null;
    const cycleVal = cycleSelect.value;
    const diplomeVal = diplomeSelect.value;
    const nom = cycleVal === ESP_GENERAL_AUTRE ? (row.querySelector('.esp-etab-filiere-cycle-autre').value || '').trim() : cycleVal;
    const diplome = diplomeVal === ESP_GENERAL_AUTRE ? (row.querySelector('.esp-etab-filiere-diplome-autre').value || '').trim() : diplomeVal;
    return { nom, diplome };
  }
  const nom = row.querySelector('.esp-etab-filiere-nom').value.trim();
  const diplome = row.querySelector('.esp-etab-filiere-diplome').value.trim();
  return { nom, diplome };
}

// ---------------- Logo de l'établissement (un seul fichier, à l'inscription) ----------------
let _espEtabRegisterLogo = null;
async function espEtabRegisterLogoChange(input){
  const file = (input.files || [])[0];
  input.value = '';
  if(!file) return;
  const msgEl = document.getElementById('esp-etab-logo-msg');
  if(msgEl) msgEl.innerHTML = '<p class="esp-sub" style="margin:4px 0;">Envoi en cours...</p>';
  try {
    _espEtabRegisterLogo = await espUploadEtabLogo(file);
    if(msgEl) msgEl.innerHTML = '';
  } catch(e){
    if(msgEl) msgEl.innerHTML = '<p class="esp-error">Erreur lors de l\'envoi du logo : ' + escapeHtml(e.message) + '</p>';
  }
  espEtabRenderRegisterLogo();
}
function espEtabRemoveRegisterLogo(){
  _espEtabRegisterLogo = null;
  espEtabRenderRegisterLogo();
}
function espEtabRenderRegisterLogo(){
  const el = document.getElementById('esp-etab-logo-preview');
  if(!el) return;
  el.innerHTML = _espEtabRegisterLogo ? `
    <div class="esp-etab-photo-thumb">
      <img src="${escapeHtml(_espEtabRegisterLogo)}" alt="Logo établissement">
      <span class="esp-etab-photo-remove" onclick="espEtabRemoveRegisterLogo()" title="Retirer" role="button" tabindex="0" onkeydown="espActivateOnKeydown(event)">${icon('x')}</span>
    </div>
  ` : '';
  espRefreshIcons();
}

// ---------------- Photos de l'établissement (jusqu'à 10, à l'inscription) ----------------
let _espEtabRegisterPhotos = [];
async function espEtabRegisterPhotosChange(input){
  const files = Array.from(input.files || []);
  const remaining = 10 - _espEtabRegisterPhotos.length;
  if(remaining <= 0){ input.value = ''; return; }
  const toUpload = files.slice(0, remaining);
  const msgEl = document.getElementById('esp-etab-photos-msg');
  if(msgEl) msgEl.innerHTML = '<p class="esp-sub" style="margin:4px 0;">Envoi en cours...</p>';
  for(const file of toUpload){
    try {
      const url = await espUploadEtabPhoto(file);
      _espEtabRegisterPhotos.push(url);
    } catch(e){
      if(msgEl) msgEl.innerHTML = '<p class="esp-error">Erreur lors de l\'envoi d\'une photo : ' + escapeHtml(e.message) + '</p>';
    }
  }
  if(msgEl && !msgEl.querySelector('.esp-error')) msgEl.innerHTML = '';
  input.value = '';
  espEtabRenderRegisterPhotos();
}
function espEtabRemoveRegisterPhoto(idx){
  _espEtabRegisterPhotos.splice(idx, 1);
  espEtabRenderRegisterPhotos();
}
function espEtabRenderRegisterPhotos(){
  const el = document.getElementById('esp-etab-photos-preview');
  if(!el) return;
  el.innerHTML = _espEtabRegisterPhotos.map((u,i) => `
    <div class="esp-etab-photo-thumb">
      <img src="${escapeHtml(u)}" alt="Photo établissement">
      <span class="esp-etab-photo-remove" onclick="espEtabRemoveRegisterPhoto(${i})" title="Retirer" role="button" tabindex="0" onkeydown="espActivateOnKeydown(event)">${icon('x')}</span>
    </div>
  `).join('');
  const label = document.getElementById('esp-etab-photos-label');
  if(label) label.textContent = `Photos de l'établissement (${_espEtabRegisterPhotos.length}/10)`;
  const input = document.getElementById('esp-etab-photos-input');
  if(input) input.style.display = _espEtabRegisterPhotos.length >= 10 ? 'none' : '';
  espRefreshIcons();
}
async function espEtabRegister(){
  const nom = document.getElementById('esp-etab-nom').value.trim();
  const region = document.getElementById('esp-etab-region').value;
  const villeSelect = document.getElementById('esp-etab-ville');
  const ville = villeSelect.value === '__autre__' ? document.getElementById('esp-etab-ville-autre').value.trim() : villeSelect.value;
  const quartier = document.getElementById('esp-etab-quartier').value.trim();
  const categorie = document.getElementById('esp-etab-categorie').value;
  const souscategorieField = document.getElementById('esp-etab-souscategorie-field');
  // Pour l'enseignement supérieur, l'établissement choisit Université ou Grande école.
  // Pour les autres catégories (technique, général), la sous-catégorie "Secondaire" est
  // attribuée automatiquement : un seul choix logique, inutile de le demander.
  const sousCategorie = (souscategorieField && souscategorieField.style.display !== 'none')
    ? document.getElementById('esp-etab-sous-categorie').value
    : 'secondaire';
  const secteur = document.getElementById('esp-etab-secteur').value;
  // "Type" reste rempli automatiquement pour la compatibilité avec le reste de l'application
  // (tableau de bord établissement, vue admin) tant que ces écrans n'ont pas été mis à jour.
  const typeParCategorie = { technique: 'Secondaire formation professionnelle et technique', general: 'Secondaire générale', superieur: 'Supérieure' };
  const type = typeParCategorie[categorie] || '';
  const responsable = document.getElementById('esp-etab-resp').value.trim();
  const contactTel = document.getElementById('esp-etab-resp-tel').value.trim();
  const tel = document.getElementById('esp-etab-tel').value.trim();
  const tel2 = document.getElementById('esp-etab-tel2').value.trim();
  const tel3 = document.getElementById('esp-etab-tel3').value.trim();
  const siteWeb = document.getElementById('esp-etab-siteweb').value.trim();
  const email = document.getElementById('esp-etab-email2').value.trim();
  const pass = document.getElementById('esp-etab-pass2').value;
  const passConfirm = document.getElementById('esp-etab-pass2-confirm').value;
  if(!nom || !ville || !email || !pass){
    document.getElementById('esp-etab-error').innerHTML = "<p class=\"esp-error\">Nom de l'établissement, ville, e-mail et mot de passe sont obligatoires.</p>";
    return;
  }
  if(espMdpTropCourt(pass)){
    document.getElementById('esp-etab-error').innerHTML = '<p class="esp-error">' + ESP_MDP_TROP_COURT_MSG + '</p>';
    return;
  }
  if(pass !== passConfirm){
    document.getElementById('esp-etab-error').innerHTML = '<p class="esp-error">Les deux mots de passe ne correspondent pas : saisissez le même mot de passe dans « Mot de passe » et « Confirmer le mot de passe ».</p>';
    return;
  }
  const db = espDB();
  if(db.etablissements.some(e => e.email === email)){
    document.getElementById('esp-etab-error').innerHTML = '<p class="esp-error">Un établissement est déjà inscrit avec cet e-mail.</p>';
    return;
  }
  const filieresProposees = [];
  const filiereMode = categorie === 'general' ? 'general' : 'libre';
  document.querySelectorAll('#esp-etab-filieres-rows .esp-etab-filiere-row').forEach(row => {
    const f = espEtabReadFiliereRow(row, filiereMode);
    if(f && f.nom && f.diplome){
      filieresProposees.push({ id: espUid(), nom: f.nom, diplome: f.diplome, conditions: '', statut: 'en_attente', date: espDate() });
    }
  });
  const id = espUid();
  const nouvelEtab = { id, nom, region, ville, quartier, type, responsable, contactTel, tel, tel2, tel3, siteWeb, email, password:pass, statut:'en_attente', active:true, dateInscription:espDate(), filieresProposees, photos: _espEtabRegisterPhotos.slice(0,10), logoUrl: _espEtabRegisterLogo, categorie, sousCategorie, secteur };
  try {
    await espInsertEtablissement(espEtabToRow(nouvelEtab));
  } catch(e){
    const msg = (e.message || '').trim();
    // Nom identique à une fiche ou à une demande en attente : le serveur refuse ; on propose la
    // récupération, et le message du serveur (contact du support) reste affiché en dessous.
    if(msg.startsWith('DOUBLON:')){
      document.getElementById('esp-etab-error').innerHTML = '<p class="esp-error">' + espEtabDoublonAvertissementHtml() + '</p>'
        + '<p class="esp-sub">' + escapeHtml(msg.slice('DOUBLON:'.length).trim()) + '</p>';
      espRefreshIcons();
      return;
    }
    if(/MOT_DE_PASSE_TROP_COURT/.test(msg)){
      document.getElementById('esp-etab-error').innerHTML = '<p class="esp-error">' + ESP_MDP_TROP_COURT_MSG + '</p>';
      return;
    }
    // Anti-robots : 3 demandes par heure et 10 par jour depuis une même connexion internet.
    if(msg.startsWith('TROP_DE_DEMANDES:')){
      const m = msg.match(/(\d+)\s*minute/);
      document.getElementById('esp-etab-error').innerHTML = '<p class="esp-error">Trop de demandes d\'inscription depuis cette connexion internet. Réessayez dans '
        + (m ? espAntiRobotsDelai(Number(m[1]) * 60) : 'quelques minutes') + '.</p>';
      return;
    }
    document.getElementById('esp-etab-error').innerHTML = '<p class="esp-error">' + escapeHtml("Erreur lors de l'inscription : " + msg) + '</p>';
    return;
  }
  espEtabRegisterShowConfirmation();
}
function espEtabRegisterShowConfirmation(){
  document.getElementById('esp-etablissement').innerHTML = `
    <div class="esp-card" style="max-width:560px;margin:0 auto;">
      <div class="esp-title">${icon('school')}Espace Établissement</div>
      <p class="esp-success">${icon('check-circle')}Votre demande d'inscription a bien été enregistrée. Elle sera examinée par l'administrateur avant publication dans le catalogue. Vous recevrez vos codes de connexion une fois votre établissement validé.</p>
      <button class="esp-btn esp-btn-primary" onclick="espBackToRoleSelect()">Retour à l'accueil</button>
    </div>
  `;
  espRefreshIcons();
}
async function espEtabLogin(){
  const email = document.getElementById('esp-etab-email').value.trim();
  const pass = document.getElementById('esp-etab-pass').value;
  let ouverture;
  try {
    ouverture = await espEtabSessionOpenRPC(email, pass);
  } catch(e){
    document.getElementById('esp-etab-error').innerHTML = '<p class="esp-error">Erreur de connexion : ' + escapeHtml(e.message) + '</p>';
    return;
  }
  // Trop d'essais ratés (anti-robots) : pause imposée par le serveur.
  if(ouverture && ouverture.bloque){
    document.getElementById('esp-etab-error').innerHTML = '<p class="esp-error">Trop d\'essais de connexion. Réessayez dans ' + espAntiRobotsDelai(ouverture.reessayer_dans_s) + '.</p>';
    return;
  }
  if(!ouverture || !ouverture.token){
    document.getElementById('esp-etab-error').innerHTML = '<p class="esp-error">E-mail ou mot de passe incorrect.</p>';
    return;
  }
  // Session par jeton : aucun mot de passe n'est conservé sur l'appareil.
  espSetTokenSession('etablissement', ouverture.id, ouverture.token, ouverture.expires_at, ouverture.nom);
  platformUnlock();
}
function espEtabLogout(){ _espEtabOwn = null; platformLogout(); }
// Appelée par espHandleSessionInvalid (auth.js) : oublie la fiche en mémoire, comme à la déconnexion.
function espEtabResetOwn(){ _espEtabOwn = null; }

// ---------------- Récupération d'un compte pré-inscrit (code reçu par courrier) ----------------
// Les établissements inscrits d'office apparaissent dans l'annuaire sans e-mail ni mot de passe.
// Pour en prendre le contrôle, l'établissement retrouve SA fiche (ville + nom, parmi les fiches
// non récupérées du cache public), puis saisit le code de CETTE fiche : etablissement_claim_v2
// (id + code ; 5 essais ratés par heure et par fiche). L'id choisi et le code restent en mémoire
// seulement : jamais dans l'adresse, la console ni le stockage du navigateur.
let _espEtabClaimFicheId = null;
let _espEtabClaimTimer = null;
const ESP_ETAB_CLAIM_MAX_FICHES = 10;
const ESP_ETAB_CLAIM_BOUTON = 'Récupérer mon établissement';

function espEtabClaimArreterMinuteur(){
  if(_espEtabClaimTimer){ clearInterval(_espEtabClaimTimer); _espEtabClaimTimer = null; }
}
function espEtabClaimQuitter(){
  espEtabClaimArreterMinuteur();
  _espEtabClaimFicheId = null;
  espRenderEtabAuth('login');
}
function espEtabClaimFichesLibres(){
  return (espDB().etablissements || []).filter(e => !e.reclame);
}

function espRenderEtabClaim(){
  espEtabClaimArreterMinuteur();
  _espEtabClaimFicheId = null;
  document.getElementById('esp-etablissement').innerHTML = `
    <button class="esp-back" onclick="espEtabClaimQuitter()">${icon('arrow-left')}Retour</button>
    <div class="esp-card" style="max-width:560px;margin:0 auto;">
      <div class="esp-title">${icon('school')}Récupérer mon établissement</div>
      <p class="esp-sub">Votre établissement figure déjà dans l'annuaire. Retrouvez sa fiche, saisissez le code reçu par courrier, puis choisissez l'e-mail et le mot de passe qui serviront à vous connecter.</p>
      <div id="esp-etab-claim-error" role="alert"></div>
      <div class="esp-field-row" style="margin-bottom:8px;">
        <div class="esp-field"><label for="esp-etab-claim-ville">Ville</label><input type="text" id="esp-etab-claim-ville" list="dl-etab-claim-ville" placeholder="Ex : Abidjan, Bouaké..."><datalist id="dl-etab-claim-ville"></datalist></div>
        <div class="esp-field"><label for="esp-etab-claim-nom">Nom de l'établissement</label><input type="text" id="esp-etab-claim-nom" list="dl-etab-claim-nom" placeholder="Ex : Lycée Sainte Marie"><datalist id="dl-etab-claim-nom"></datalist></div>
      </div>
      <div id="esp-etab-claim-fiches" style="margin-bottom:12px;"></div>
      <div class="esp-field" style="margin-bottom:12px;">
        <label for="esp-etab-claim-code">Code de récupération (8 signes)</label>
        <input type="text" id="esp-etab-claim-code" autocomplete="off" autocapitalize="characters" spellcheck="false" placeholder="Ex : A7K9QPX2" style="text-transform:uppercase;letter-spacing:2px;">
        <p class="esp-sub" style="margin:4px 0 0;">Pas de lettres O, I, L ni de chiffres 0, 1 dans les codes.</p>
      </div>
      <div class="esp-field" style="margin-bottom:12px;"><label for="esp-etab-claim-email">E-mail de l'établissement</label><input type="email" id="esp-etab-claim-email" placeholder="contact@etablissement.ci"></div>
      <div class="esp-field" style="margin-bottom:8px;"><label for="esp-etab-claim-pass">Choisir un mot de passe</label><input type="password" id="esp-etab-claim-pass" autocomplete="new-password" oninput="espMdpIndicateurMaj(this)" aria-describedby="esp-etab-claim-pass-longueur">${espMdpIndicateurHtml('esp-etab-claim-pass')}</div>
      <div class="esp-field" style="margin-bottom:12px;"><label for="esp-etab-claim-pass2">Confirmer le mot de passe</label><input type="password" id="esp-etab-claim-pass2" autocomplete="new-password" onkeydown="if(event.key==='Enter')espEtabClaim()"></div>
      <p class="esp-sub" style="margin:4px 0 8px;">Facultatif :</p>
      <div class="esp-field" style="margin-bottom:12px;"><label for="esp-etab-claim-resp">Nom du responsable</label><input type="text" id="esp-etab-claim-resp" placeholder="Optionnel si déjà renseigné par l'administration"></div>
      <div class="esp-field" style="margin-bottom:12px;"><label for="esp-etab-claim-resp-tel">Téléphone du responsable</label><input type="tel" id="esp-etab-claim-resp-tel" placeholder="Optionnel — usage interne, jamais public"></div>
      <div class="esp-field-row" style="margin-bottom:12px;">
        <div class="esp-field"><label for="esp-etab-claim-tel">Téléphone</label><input type="tel" id="esp-etab-claim-tel" placeholder="Optionnel"></div>
        <div class="esp-field"><label for="esp-etab-claim-tel2">Téléphone 2</label><input type="tel" id="esp-etab-claim-tel2" placeholder="Optionnel"></div>
      </div>
      <div class="esp-field" style="margin-bottom:12px;"><label for="esp-etab-claim-tel3">Téléphone 3</label><input type="tel" id="esp-etab-claim-tel3" placeholder="Optionnel"></div>
      <div class="esp-field" style="margin-bottom:14px;"><label for="esp-etab-claim-siteweb">Site web</label><input type="text" id="esp-etab-claim-siteweb" placeholder="Optionnel"></div>
      <button class="esp-btn esp-btn-primary" id="esp-etab-claim-btn" onclick="espEtabClaim()">${ESP_ETAB_CLAIM_BOUTON}</button>
    </div>
  `;
  const majFiches = espDebounce(espEtabClaimMajFiches, 150);
  document.getElementById('esp-etab-claim-ville').addEventListener('input', majFiches);
  document.getElementById('esp-etab-claim-nom').addEventListener('input', majFiches);
  // Code : majuscules, sans espace ni tiret, 8 signes au plus (un code collé avec espaces passe).
  const codeEl = document.getElementById('esp-etab-claim-code');
  codeEl.addEventListener('input', () => {
    const v = codeEl.value.toUpperCase().replace(/[\s-]+/g, '').slice(0, 8);
    if(v !== codeEl.value) codeEl.value = v;
  });
  espEtabClaimMajFiches();
  espRefreshIcons();
}

// Suggestions Ville / Nom (fiches non récupérées ; noms restreints à la ville saisie) et liste
// des fiches correspondantes à cocher : départage les homonymes, sélection unique pré-cochée.
function espEtabClaimMajFiches(){
  const box = document.getElementById('esp-etab-claim-fiches');
  if(!box) return;
  const nVille = espTexteRecherche(document.getElementById('esp-etab-claim-ville').value);
  const nNom = espTexteRecherche(document.getElementById('esp-etab-claim-nom').value);
  const libres = espEtabClaimFichesLibres();
  const dansVille = libres.filter(e => !nVille || espTexteRecherche(e.ville).includes(nVille));
  espFillDatalist('dl-etab-claim-ville', libres.map(e => e.ville));
  espFillDatalist('dl-etab-claim-nom', dansVille.map(e => e.nom));

  const message = texte => { _espEtabClaimFicheId = null; box.innerHTML = '<p class="esp-sub" style="margin:0;">' + escapeHtml(texte) + '</p>'; };
  if(!nVille && !nNom) return message("Saisissez la ville et le nom de votre établissement pour retrouver sa fiche.");
  const trouvees = dansVille
    .filter(e => !nNom || espTexteRecherche(e.nom).includes(nNom))
    .sort((a, b) => (a.nom || '').localeCompare(b.nom || '', 'fr') || (a.ville || '').localeCompare(b.ville || '', 'fr'));
  if(!trouvees.length) return message("Aucune fiche non récupérée ne correspond. Vérifiez l'orthographe ; si votre établissement a déjà été récupéré, connectez-vous.");
  if(trouvees.length > ESP_ETAB_CLAIM_MAX_FICHES) return message(trouvees.length + ' fiches correspondent : précisez la ville ou le nom.');
  if(!trouvees.some(e => e.id === _espEtabClaimFicheId)) _espEtabClaimFicheId = trouvees.length === 1 ? trouvees[0].id : null;
  box.innerHTML = '<p class="esp-sub" style="margin:0 0 6px;">Choisissez votre établissement :</p>' + trouvees.map(e => `
    <label style="display:flex;gap:8px;align-items:flex-start;padding:8px 10px;border:1px solid var(--border);border-radius:8px;margin-bottom:6px;cursor:pointer;">
      <input type="radio" name="esp-etab-claim-fiche" value="${escapeHtml(e.id)}" ${e.id === _espEtabClaimFicheId ? 'checked' : ''} onchange="_espEtabClaimFicheId = this.value">
      <span><b>${escapeHtml(e.nom)}</b><br><span class="esp-sub" style="margin:0;">${[e.ville, e.quartier].filter(Boolean).map(escapeHtml).join(' · ')} · ${espEtabCategorieLabel(e)}</span></span>
    </label>`).join('');
}

// TROP_D_ESSAIS : message du serveur + compte à rebours ; bouton désactivé jusqu'à la fin du
// délai. Le minuteur s'arrête seul si l'écran a été quitté.
function espEtabClaimBloquer(message, secondes){
  espEtabClaimArreterMinuteur();
  const fin = Date.now() + Math.max(1, Math.round(Number(secondes) || 3600)) * 1000;
  const texte = message || "Trop d'essais ratés pour cet établissement.";
  const afficher = () => {
    const btn = document.getElementById('esp-etab-claim-btn');
    const errEl = document.getElementById('esp-etab-claim-error');
    if(!btn || !errEl){ espEtabClaimArreterMinuteur(); return; }
    const reste = Math.ceil((fin - Date.now()) / 1000);
    if(reste <= 0){
      espEtabClaimArreterMinuteur();
      btn.disabled = false;
      btn.textContent = ESP_ETAB_CLAIM_BOUTON;
      errEl.innerHTML = '<p class="esp-success">Vous pouvez réessayer.</p>';
      return;
    }
    btn.disabled = true;
    btn.textContent = 'Réessayer dans ' + Math.floor(reste / 60) + ' min ' + String(reste % 60).padStart(2, '0') + ' s';
    errEl.innerHTML = '<p class="esp-error">' + escapeHtml(texte) + '</p>';
  };
  afficher();
  _espEtabClaimTimer = setInterval(afficher, 1000);
}

async function espEtabClaim(){
  const errEl = document.getElementById('esp-etab-claim-error');
  const btn = document.getElementById('esp-etab-claim-btn');
  if(!errEl || (btn && btn.disabled)) return;
  const codeEl = document.getElementById('esp-etab-claim-code');
  const code = codeEl.value.toUpperCase().replace(/[\s-]+/g, '');
  const email = document.getElementById('esp-etab-claim-email').value.trim();
  const pass = document.getElementById('esp-etab-claim-pass').value;
  const pass2 = document.getElementById('esp-etab-claim-pass2').value;
  const responsable = document.getElementById('esp-etab-claim-resp').value.trim();
  const contactTel = document.getElementById('esp-etab-claim-resp-tel').value.trim();
  const tel = document.getElementById('esp-etab-claim-tel').value.trim();
  const tel2 = document.getElementById('esp-etab-claim-tel2').value.trim();
  const tel3 = document.getElementById('esp-etab-claim-tel3').value.trim();
  const siteWeb = document.getElementById('esp-etab-claim-siteweb').value.trim();
  const erreur = texte => { errEl.innerHTML = '<p class="esp-error">' + escapeHtml(texte) + '</p>'; };
  if(!_espEtabClaimFicheId) return erreur("Choisissez d'abord la fiche de votre établissement (ville et nom).");
  if(code.length !== 8) return erreur('Le code de récupération compte 8 signes.');
  if(!email) return erreur("L'e-mail de l'établissement est obligatoire.");
  if(!ESP_EMAIL_RE.test(email)) return erreur('Merci de saisir une adresse e-mail valide.');
  if(espMdpTropCourt(pass)) return erreur(ESP_MDP_TROP_COURT_MSG);
  if(pass !== pass2) return erreur('Les mots de passe ne correspondent pas.');

  errEl.innerHTML = '';
  if(btn){ btn.disabled = true; btn.textContent = 'Vérification…'; }
  const libererBouton = () => { if(btn){ btn.disabled = false; btn.textContent = ESP_ETAB_CLAIM_BOUTON; } };
  let rep;
  try {
    rep = await espEtabClaimV2RPC(_espEtabClaimFicheId, code, email, pass, responsable, tel, tel2, tel3, siteWeb, contactTel);
  } catch(e){
    libererBouton();
    return erreur('Le serveur ne répond pas pour le moment. Réessayez dans quelques instants.');
  }

  if(rep && rep.ok){
    codeEl.value = '';
    _espEtabClaimFicheId = null;
    try { await espLoadFromSupabase(true); } catch(e){}
    // Fiche récupérée : ouverture de session par jeton avec les identifiants choisis, comme une connexion.
    let ouverture = null;
    try { ouverture = await espEtabSessionOpenRPC(email, pass); } catch(e){}
    if(!ouverture || !ouverture.token){
      espRenderEtabAuth('login');
      document.getElementById('esp-etab-error').innerHTML = '<p class="esp-success">Établissement récupéré. Connectez-vous avec votre e-mail et votre mot de passe.</p>';
      return;
    }
    espSetTokenSession('etablissement', ouverture.id, ouverture.token, ouverture.expires_at, ouverture.nom);
    platformUnlock();
    return;
  }

  libererBouton();
  switch(rep && rep.erreur){
    case 'CODE_INVALIDE': {
      const n = Math.max(0, Number(rep.essais_restants) || 0);
      return erreur('Code incorrect, il vous reste ' + n + ' essai(s).' + (n === 0 ? ' La récupération de cette fiche est bloquée pendant une heure.' : ''));
    }
    case 'TROP_D_ESSAIS':
      codeEl.value = '';
      return espEtabClaimBloquer(rep.message, rep.reessayer_dans_s);
    case 'FICHE_DEJA_RECLAMEE':
      errEl.innerHTML = '<p class="esp-error">Cette fiche est déjà récupérée, connectez-vous. <span class="esp-toggle-link" onclick="espEtabClaimQuitter()" role="button" tabindex="0" onkeydown="espActivateOnKeydown(event)">Se connecter</span></p>';
      return;
    case 'EMAIL_DEJA_UTILISE':
      return erreur('Cet e-mail est déjà utilisé par un autre établissement. Choisissez-en un autre.');
    case 'FICHE_INTROUVABLE':
      _espEtabClaimFicheId = null;
      espEtabClaimMajFiches();
      return erreur("Cette fiche n'existe plus. Recherchez à nouveau votre établissement.");
    case 'CHAMPS_OBLIGATOIRES':
      return erreur('La fiche, le code, l\'e-mail et le mot de passe sont obligatoires.');
    case 'MOT_DE_PASSE_TROP_COURT':
      return erreur(ESP_MDP_TROP_COURT_MSG);
    default:
      return erreur('La récupération a échoué. Réessayez dans quelques instants.');
  }
}

// ---------------- Cache non masqué de l'établissement connecté (sa propre fiche) ----------------
// Alimenté par etablissement_get_own(), jamais par list_etablissements() : cette dernière masque
// tel/tel2/tel3/email/site_web tant que non premium, et ne renvoie jamais responsable/contact_tel.
// null = pas encore chargé.
let _espEtabOwn = null;
let _espEtabOwnLoading = false;
async function espEtabEnsureOwnLoaded(){
  const session = espSession();
  if(!session || session.role !== 'etablissement') return;
  if((_espEtabOwn && _espEtabOwn.id === session.id) || _espEtabOwnLoading) return;
  _espEtabOwnLoading = true;
  let own;
  try {
    own = await espEtabGetOwnRPC();
  } catch(e){
    _espEtabOwnLoading = false;
    if(e.espSessionInvalid) return; // bandeau "session expirée" déjà affiché
    alert("Erreur lors du chargement de votre fiche établissement : " + e.message);
    return;
  }
  _espEtabOwnLoading = false;
  if(!own){ espEtabLogout(); return; }
  _espEtabOwn = own;
  espRenderEtabDashboard();
}
// Invalide le cache et relance le rendu après toute mutation depuis le tableau de bord :
// garantit que la fiche affichée reste alignée avec la base plutôt que des patchs locaux
// dispersés qui finissent par diverger.
async function espEtabRefreshOwnAndDashboard(){
  _espEtabOwn = null;
  try { await espLoadFromSupabase(true); } catch(e){}
  espRenderEtabDashboard();
}

function espRenderEtabDashboard(){
  const session = espSession();
  if(!_espEtabOwn || _espEtabOwn.id !== session.id){
    document.getElementById('esp-etablissement').innerHTML = '<p class="esp-empty">Chargement de votre fiche…</p>';
    espEtabEnsureOwnLoaded();
    return;
  }
  const etab = _espEtabOwn;

  const statutLabel = etab.statut === 'en_attente' ? 'En attente de validation' : etab.statut === 'valide' ? 'Validé' : 'Refusé';
  const statutMsg = etab.statut === 'en_attente'
    ? "Votre inscription, ainsi que les filières que vous avez renseignées, sont en cours d'examen par l'administrateur de la plateforme."
    : etab.statut === 'refuse'
    ? "Votre inscription n'a pas été validée. Contactez l'administrateur de la plateforme pour plus d'informations."
    : "Votre établissement est validé.";

  document.getElementById('esp-etablissement').innerHTML = `
    <div class="esp-user-header">
      <span class="esp-user-name">${icon('school')}${escapeHtml(etab.nom)}</span>
      <button class="esp-btn" onclick="espEtabLogout()">Déconnexion</button>
    </div>
    <div class="esp-card">
      <div style="display:flex;justify-content:space-between;align-items:flex-start;gap:10px;flex-wrap:wrap;">
        <div>
          <p><span class="esp-badge ${etab.statut}">${statutLabel}</span></p>
          <p class="esp-sub">${statutMsg}</p>
          <p class="esp-sub" style="margin-top:10px;">${[etab.ville, etab.quartier, etab.region].filter(Boolean).map(escapeHtml).join(' · ')} · ${escapeHtml(etab.type)} · Responsable : ${escapeHtml(etab.responsable)} · ${escapeHtml(etab.tel)} · ${escapeHtml(etab.email)}</p>
        </div>
        <button class="esp-btn" onclick="espEtabToggleEditInfo()">${icon('pencil')}Modifier</button>
      </div>
      <div id="esp-etab-info-form" style="display:none;margin-top:16px;border-top:1px dashed var(--border);padding-top:16px;">
        <div class="esp-field-row">
          <div class="esp-field"><label>Nom de l'établissement</label><input type="text" id="esp-etab-edit-nom" value="${escapeHtml(etab.nom)}"></div>
          <div class="esp-field"><label>Type d'établissement</label>
            <select id="esp-etab-edit-type">
              <option>Secondaire générale</option>
              <option>Secondaire formation professionnelle et technique</option>
              <option>Supérieure</option>
            </select>
          </div>
        </div>
        <div class="esp-field-row">
          <div class="esp-field"><label>Nom du responsable</label><input type="text" id="esp-etab-edit-resp" value="${escapeHtml(etab.responsable||'')}"></div>
          <div class="esp-field"><label>Téléphone du responsable</label><input type="tel" id="esp-etab-edit-resp-tel" value="${escapeHtml(etab.contactTel||'')}" placeholder="Usage interne, jamais public"></div>
        </div>
        <div class="esp-field-row">
          <div class="esp-field"><label>Téléphone</label><input type="tel" id="esp-etab-edit-tel" value="${escapeHtml(etab.tel||'')}"></div>
          <div class="esp-field"><label>E-mail</label><input type="email" id="esp-etab-edit-email" value="${escapeHtml(etab.email||'')}"></div>
        </div>
        <button class="esp-btn esp-btn-primary" onclick="espEtabSaveInfo()">Enregistrer</button>
        <div id="esp-etab-info-msg"></div>
      </div>
    </div>

    <div class="esp-card">
      <div class="esp-title" style="font-size:15px;">${icon('phone')}Contact & site web</div>
      <p class="esp-sub" style="margin-bottom:10px;">Numéros supplémentaires et site web — visibles publiquement une fois le Premium actif, mais modifiables dès maintenant.</p>
      <div class="esp-field-row">
        <div class="esp-field"><label>Téléphone 2</label><input type="tel" id="esp-etab-extra-tel2" value="${escapeHtml(etab.tel2||'')}" placeholder="Optionnel"></div>
        <div class="esp-field"><label>Téléphone 3</label><input type="tel" id="esp-etab-extra-tel3" value="${escapeHtml(etab.tel3||'')}" placeholder="Optionnel"></div>
      </div>
      <div class="esp-field" style="margin-bottom:10px;"><label>Site web</label><input type="url" id="esp-etab-extra-site-web" value="${escapeHtml(etab.siteWeb||'')}" placeholder="https://..."></div>
      <button class="esp-btn esp-btn-primary" onclick="espEtabSaveContactExtras()">Enregistrer</button>
      <div id="esp-etab-extras-msg"></div>
    </div>

    <div class="esp-card">
      <div class="esp-title" style="font-size:15px;">${icon('image')}Logo & photos <span class="esp-badge ${etab.premium ? 'valide' : 'non_reclame'}" style="margin-left:6px;">${etab.premium ? 'Premium actif' : 'Visible avec Premium'}</span></div>
      ${!etab.premium ? `
        <div style="margin-bottom:14px;padding-bottom:14px;border-bottom:1px dashed var(--border);">
          <p class="esp-sub">Votre logo et vos photos sont enregistrés. Ils seront visibles par le public une fois le Premium activé.</p>
          ${etab.demandePremium ? `
            <p class="esp-sub"><span class="esp-badge en_attente">${icon('clock')}Demande en attente de validation</span>${etab.demandePremiumDate ? ' — envoyée le ' + escapeHtml(etab.demandePremiumDate) : ''}</p>
          ` : `
            <button class="esp-btn esp-btn-primary" onclick="espEtabDemanderPremium()">Demander le mode Premium</button>
            <div id="esp-etab-premium-msg"></div>
          `}
        </div>
      ` : ''}
        <div class="esp-title" style="font-size:14px;">Logo</div>
        <p class="esp-sub" style="margin-bottom:10px;">Affiché dans le médaillon de votre fiche établissement.</p>
        <div id="esp-etab-logo-dash-preview" class="esp-etab-photos-grid">
          ${etab.logoUrl ? `
            <div class="esp-etab-photo-thumb">
              <img src="${escapeHtml(etab.logoUrl)}" alt="Logo établissement">
              <span class="esp-etab-photo-remove" onclick="espEtabRemoveLogo()" title="Retirer" role="button" tabindex="0" onkeydown="espActivateOnKeydown(event)">${icon('x')}</span>
            </div>
          ` : ''}
        </div>
        ${!etab.logoUrl ? `<input type="file" id="esp-etab-logo-dash-input" accept="image/*" onchange="espEtabDashboardLogoChange(this)">` : ''}
        <div id="esp-etab-logo-dash-msg"></div>

        <div class="esp-title" style="font-size:14px;margin-top:18px;border-top:1px dashed var(--border);padding-top:14px;">Mes photos (${(etab.photos||[]).length}/10)</div>
        <p class="esp-sub" style="margin-bottom:10px;">Visibles par les visiteurs qui consultent votre établissement dans la recherche${etab.premium ? '' : ', une fois le Premium activé'}.</p>
        <div id="esp-etab-photos-dash-grid" class="esp-etab-photos-grid">
          ${(etab.photos||[]).map((u,i) => `
            <div class="esp-etab-photo-thumb">
              <img src="${escapeHtml(u)}" alt="Photo établissement">
              <span class="esp-etab-photo-remove" onclick="espEtabRemovePhoto(${i})" title="Retirer" role="button" tabindex="0" onkeydown="espActivateOnKeydown(event)">${icon('x')}</span>
            </div>
          `).join('')}
        </div>
        ${(etab.photos||[]).length < 10 ? `<input type="file" id="esp-etab-photos-dash-input" accept="image/*" multiple onchange="espEtabDashboardPhotosChange(this)">` : `<p class="esp-sub">Maximum de 10 photos atteint.</p>`}
        <div id="esp-etab-photos-dash-msg"></div>
    </div>

    <div class="esp-card">
      <div class="esp-title" style="font-size:15px;">Localisation</div>
      <p class="esp-sub" style="margin-bottom:10px;">Utilisée pour permettre aux élèves de vous retrouver dans la recherche d'établissements.${!etab.region ? ' <b>À compléter.</b>' : ''}</p>
      <div class="esp-field-row">
        <div class="esp-field"><label>Région</label>
          <select id="esp-etab-edit-region" onchange="espEtabEditUpdateVilleOptions()">
            ${espRegionsListe().map(r => `<option value="${escapeHtml(r)}">${escapeHtml(r)}</option>`).join('')}
          </select>
        </div>
        <div class="esp-field"><label>Ville</label>
          <select id="esp-etab-edit-ville" onchange="espEtabEditToggleVilleAutre()"></select>
        </div>
      </div>
      <div class="esp-field-row" id="esp-etab-edit-ville-autre-row" style="display:none;">
        <div class="esp-field"><label>Précisez la ville</label><input type="text" id="esp-etab-edit-ville-autre"></div>
      </div>
      <div class="esp-field" style="margin-bottom:10px;"><label>Quartier</label><input type="text" id="esp-etab-edit-quartier" value="${escapeHtml(etab.quartier||'')}" placeholder="Facultatif"></div>
      <button class="esp-btn esp-btn-primary" onclick="espEtabSaveLocalisation()">Enregistrer</button>
      <div id="esp-etab-localisation-msg"></div>
    </div>

    <div class="esp-card">
      <div class="esp-title" style="font-size:15px;">Mes filières (${(etab.filieresProposees||[]).length}/${ESP_ETAB_FILIERES_MAX})</div>
      ${(etab.filieresProposees||[]).length ? etab.filieresProposees.map(f => `
        <div class="esp-note-item" style="border-left-color:var(--green-dark);display:flex;justify-content:space-between;align-items:center;gap:8px;">
          <span><b>${escapeHtml(f.nom)}</b> (${escapeHtml(f.diplome)}) <span class="esp-badge ${f.statut}" style="margin-left:6px;">${f.statut === 'en_attente' ? 'En attente' : f.statut === 'valide' ? 'Validée' : 'Refusée'}</span></span>
          <button class="esp-btn esp-btn-danger" style="padding:4px 9px;font-size:12px;flex-shrink:0;" title="Supprimer cette filière" onclick="espEtabDeleteFiliereDashboard('${f.id}')">${icon('trash-2')}</button>
        </div>
      `).join('') : `<p class="esp-empty">Aucune filière renseignée.</p>`}
      ${(etab.filieresProposees||[]).length < ESP_ETAB_FILIERES_MAX ? `
        <div id="esp-etab-add-filiere-form" style="margin-top:14px;border-top:1px dashed var(--border);padding-top:14px;">
          ${etab.categorie === 'general' ? espEtabFiliereGeneralFormHtml() : `
            <div class="esp-field-row">
              <div class="esp-field"><input type="text" id="esp-etab-new-filiere-nom" placeholder="Nom de la filière"></div>
              <div class="esp-field"><input type="text" id="esp-etab-new-filiere-diplome" placeholder="Diplôme préparé (Ex : CAP, BT, BTS, Licence...)"></div>
            </div>
          `}
          <button class="esp-btn esp-btn-primary" onclick="espEtabAddFiliereDashboard()">+ Ajouter cette filière</button>
          <div id="esp-etab-add-filiere-msg"></div>
        </div>
      ` : `<p class="esp-sub" style="margin-top:10px;">Maximum de ${ESP_ETAB_FILIERES_MAX} filières atteint.</p>`}
    </div>
  `;

  const initRegion = etab.region && espRegionsListe().includes(etab.region) ? etab.region : espRegionsListe()[0];
  document.getElementById('esp-etab-edit-region').value = initRegion;
  espEtabEditUpdateVilleOptions();
  const villes = espVillesPourRegion(initRegion);
  const villeSelect = document.getElementById('esp-etab-edit-ville');
  if(etab.ville && villes.includes(etab.ville)){
    villeSelect.value = etab.ville;
  } else if(etab.ville){
    villeSelect.value = '__autre__';
    document.getElementById('esp-etab-edit-ville-autre').value = etab.ville;
    espEtabEditToggleVilleAutre();
  }
  const typeSelect = document.getElementById('esp-etab-edit-type');
  if(typeSelect) typeSelect.value = etab.type;
  espRefreshIcons();
}

// ---------------- Modifier les informations générales ----------------
function espEtabToggleEditInfo(){
  const form = document.getElementById('esp-etab-info-form');
  if(!form) return;
  form.style.display = form.style.display === 'none' ? '' : 'none';
}
async function espEtabSaveInfo(){
  const msgEl = document.getElementById('esp-etab-info-msg');
  const nom = document.getElementById('esp-etab-edit-nom').value.trim();
  const type = document.getElementById('esp-etab-edit-type').value;
  const responsable = document.getElementById('esp-etab-edit-resp').value.trim();
  const contactTel = document.getElementById('esp-etab-edit-resp-tel').value.trim();
  const tel = document.getElementById('esp-etab-edit-tel').value.trim();
  const email = document.getElementById('esp-etab-edit-email').value.trim();
  if(!nom || !email){
    msgEl.innerHTML = '<p class="esp-error">Le nom et l\'e-mail sont obligatoires.</p>';
    return;
  }
  msgEl.innerHTML = '<p class="esp-sub" style="margin:6px 0 0;">Enregistrement...</p>';
  try {
    const ok = await espEtabUpdateInfoRPC(nom, type, responsable, tel, email, contactTel);
    if(!ok){ msgEl.innerHTML = '<p class="esp-error">Action impossible (limite atteinte ou accès refusé).</p>'; return; }
    await espEtabRefreshOwnAndDashboard();
  } catch(e){
    if(e.espSessionInvalid) return; // bandeau "session expirée" déjà affiché
    if(/EMAIL_DEJA_UTILISE/.test(e.message || '')){
      msgEl.innerHTML = '<p class="esp-error">Cet e-mail est déjà utilisé par un autre établissement.</p>';
      return;
    }
    msgEl.innerHTML = '<p class="esp-error">Erreur : ' + escapeHtml(e.message) + '</p>';
  }
}

// ---------------- Contacts supplémentaires + site web (modifiables par tous ; affichés au public avec Premium) ----------------
async function espEtabSaveContactExtras(){
  const msgEl = document.getElementById('esp-etab-extras-msg');
  const tel2 = document.getElementById('esp-etab-extra-tel2').value.trim();
  const tel3 = document.getElementById('esp-etab-extra-tel3').value.trim();
  const siteWeb = document.getElementById('esp-etab-extra-site-web').value.trim();
  msgEl.innerHTML = '<p class="esp-sub" style="margin:6px 0 0;">Enregistrement...</p>';
  try {
    const ok = await espEtabUpdateContactExtrasRPC(tel2, tel3, siteWeb);
    if(!ok){ msgEl.innerHTML = '<p class="esp-error">Action impossible (limite atteinte ou accès refusé).</p>'; return; }
    await espEtabRefreshOwnAndDashboard();
  } catch(e){
    if(e.espSessionInvalid) return;
    msgEl.innerHTML = '<p class="esp-error">Erreur : ' + escapeHtml(e.message) + '</p>';
  }
}

// ---------------- Ajout d'une filière depuis le tableau de bord (jusqu'à ESP_ETAB_FILIERES_MAX) ----------------
// Enseignement général : Cycle -> Diplôme en menus déroulants dépendants (+ "Autre"), comme
// à l'inscription (cf. espEtabFiliereRowGeneralHtml). Autres catégories : texte libre inchangé.
function espEtabFiliereGeneralFormHtml(){
  return `
    <div class="esp-field-row">
      <div class="esp-field">
        <select id="esp-etab-new-filiere-cycle" onchange="espEtabDashboardFiliereCycleChange()">
          <option value="">Cycle...</option>
          ${espEtabFiliereCycleOptionsHtml()}
        </select>
        <input type="text" id="esp-etab-new-filiere-cycle-autre" placeholder="Précisez le cycle" style="display:none;margin-top:6px;">
      </div>
      <div class="esp-field">
        <select id="esp-etab-new-filiere-diplome-select" onchange="espEtabDashboardFiliereDiplomeChange()">
          <option value="">Diplôme...</option>
        </select>
        <input type="text" id="esp-etab-new-filiere-diplome-autre" placeholder="Précisez le diplôme" style="display:none;margin-top:6px;">
      </div>
    </div>
  `;
}
function espEtabDashboardFiliereCycleChange(){
  const cycleSelect = document.getElementById('esp-etab-new-filiere-cycle');
  const cycleAutre = document.getElementById('esp-etab-new-filiere-cycle-autre');
  const diplomeSelect = document.getElementById('esp-etab-new-filiere-diplome-select');
  const diplomeAutre = document.getElementById('esp-etab-new-filiere-diplome-autre');
  if(!cycleSelect || !diplomeSelect) return;
  const cycle = cycleSelect.value;
  if(cycleAutre) cycleAutre.style.display = cycle === ESP_GENERAL_AUTRE ? '' : 'none';
  const diplomes = cycle === ESP_GENERAL_AUTRE ? [] : espGeneralDiplomesPourCycle(cycle);
  diplomeSelect.innerHTML = '<option value="">Diplôme...</option>'
    + diplomes.map(d => `<option value="${escapeHtml(d)}">${escapeHtml(d)}</option>`).join('')
    + `<option value="${ESP_GENERAL_AUTRE}">Autre (préciser)</option>`;
  if(diplomeAutre) diplomeAutre.style.display = 'none';
}
function espEtabDashboardFiliereDiplomeChange(){
  const diplomeSelect = document.getElementById('esp-etab-new-filiere-diplome-select');
  const diplomeAutre = document.getElementById('esp-etab-new-filiere-diplome-autre');
  if(!diplomeSelect || !diplomeAutre) return;
  diplomeAutre.style.display = diplomeSelect.value === ESP_GENERAL_AUTRE ? '' : 'none';
}
async function espEtabAddFiliereDashboard(){
  const msgEl = document.getElementById('esp-etab-add-filiere-msg');
  let nom, diplome;
  if(_espEtabOwn && _espEtabOwn.categorie === 'general'){
    const cycleSelect = document.getElementById('esp-etab-new-filiere-cycle');
    const diplomeSelect = document.getElementById('esp-etab-new-filiere-diplome-select');
    const cycleVal = cycleSelect ? cycleSelect.value : '';
    const diplomeVal = diplomeSelect ? diplomeSelect.value : '';
    nom = cycleVal === ESP_GENERAL_AUTRE ? (document.getElementById('esp-etab-new-filiere-cycle-autre').value || '').trim() : cycleVal;
    diplome = diplomeVal === ESP_GENERAL_AUTRE ? (document.getElementById('esp-etab-new-filiere-diplome-autre').value || '').trim() : diplomeVal;
  } else {
    const nomEl = document.getElementById('esp-etab-new-filiere-nom');
    const diplomeEl = document.getElementById('esp-etab-new-filiere-diplome');
    nom = nomEl.value.trim();
    diplome = diplomeEl.value.trim();
  }
  if(!nom || !diplome){
    msgEl.innerHTML = '<p class="esp-error">Nom de la filière et diplôme préparé sont obligatoires.</p>';
    return;
  }
  msgEl.innerHTML = '<p class="esp-sub" style="margin:6px 0 0;">Ajout en cours...</p>';
  try {
    const ok = await espEtabAddFiliereRPC(nom, diplome);
    if(!ok){ msgEl.innerHTML = '<p class="esp-error">Action impossible (limite atteinte ou accès refusé).</p>'; return; }
  } catch(e){
    if(e.espSessionInvalid) return;
    msgEl.innerHTML = '<p class="esp-error">Erreur : ' + escapeHtml(e.message) + '</p>';
    return;
  }
  await espEtabRefreshOwnAndDashboard();
}

// ---------------- Suppression d'une filière déjà ajoutée ----------------
async function espEtabDeleteFiliereDashboard(filiereId){
  if(!confirm('Supprimer définitivement cette filière ? Cette action est irréversible.')) return;
  try {
    const ok = await espEtabDeleteFiliereRPC(filiereId);
    if(!ok){ alert("Action impossible (limite atteinte ou accès refusé)."); return; }
  } catch(e){
    if(e.espSessionInvalid) return;
    alert('Erreur : ' + e.message);
    return;
  }
  await espEtabRefreshOwnAndDashboard();
}

// ---------------- Demande d'activation du mode Premium ----------------
async function espEtabDemanderPremium(){
  const msgEl = document.getElementById('esp-etab-premium-msg');
  if(msgEl) msgEl.innerHTML = '<p class="esp-sub" style="margin:6px 0 0;">Envoi de la demande...</p>';
  try {
    const ok = await espEtabDemanderPremiumRPC();
    if(!ok){ if(msgEl) msgEl.innerHTML = '<p class="esp-error">Action impossible (limite atteinte ou accès refusé).</p>'; return; }
  } catch(e){
    if(e.espSessionInvalid) return;
    if(msgEl) msgEl.innerHTML = '<p class="esp-error">Erreur : ' + escapeHtml(e.message) + '</p>';
    return;
  }
  await espEtabRefreshOwnAndDashboard();
}

// ---------------- Photos (modifiables après inscription, Premium ou non ; affichées au public avec Premium) ----------------
async function espEtabDashboardPhotosChange(input){
  if(!_espEtabOwn) return;
  const current = _espEtabOwn.photos || [];
  const files = Array.from(input.files || []);
  const remaining = 10 - current.length;
  if(remaining <= 0){ input.value = ''; return; }
  const toUpload = files.slice(0, remaining);
  const msgEl = document.getElementById('esp-etab-photos-dash-msg');
  if(msgEl) msgEl.innerHTML = '<p class="esp-sub" style="margin:4px 0;">Envoi en cours...</p>';
  const newUrls = [];
  const echecs = [];
  for(const file of toUpload){
    try { newUrls.push(await espUploadEtabPhoto(file)); }
    catch(e){ echecs.push(file.name + ' (' + e.message + ')'); }
  }
  input.value = '';
  const echecsTexte = echecs.length
    ? (echecs.length > 1 ? 'Ces photos n\'ont pas pu être envoyées : ' : 'Cette photo n\'a pas pu être envoyée : ') + echecs.join(', ') + '. Vérifiez votre connexion et réessayez.'
    : '';
  if(!newUrls.length){ if(msgEl) msgEl.innerHTML = '<p class="esp-error">' + escapeHtml(echecsTexte) + '</p>'; return; }
  const updated = [...current, ...newUrls];
  try {
    const ok = await espEtabUpdatePhotosRPC(updated);
    if(!ok){ if(msgEl) msgEl.innerHTML = '<p class="esp-error">Vos photos ont été envoyées mais n\'ont pas pu être enregistrées sur votre fiche (fiche introuvable). Rechargez la page puis réessayez.</p>'; return; }
    await espEtabRefreshOwnAndDashboard();
    // Le tableau de bord est redessiné (rechargement asynchrone de la fiche) : un message posé
    // dans le bloc serait effacé, d'où l'alerte pour les photos restées en échec.
    if(echecsTexte) alert(echecsTexte);
  } catch(e){
    if(e.espSessionInvalid) return;
    if(msgEl) msgEl.innerHTML = '<p class="esp-error">Vos photos n\'ont pas pu être enregistrées : ' + escapeHtml(e.message) + '</p>';
  }
}
async function espEtabRemovePhoto(idx){
  if(!_espEtabOwn) return;
  const updated = (_espEtabOwn.photos || []).slice();
  updated.splice(idx, 1);
  try {
    const ok = await espEtabUpdatePhotosRPC(updated);
    if(!ok) return;
    await espEtabRefreshOwnAndDashboard();
  } catch(e){}
}

// ---------------- Logo (modifiable après inscription, Premium ou non, y compris pour un compte réclamé ; affiché au public avec Premium) ----------------
async function espEtabDashboardLogoChange(input){
  const file = (input.files || [])[0];
  input.value = '';
  if(!file) return;
  const msgEl = document.getElementById('esp-etab-logo-dash-msg');
  if(msgEl) msgEl.innerHTML = '<p class="esp-sub" style="margin:4px 0;">Envoi en cours...</p>';
  let url;
  try { url = await espUploadEtabLogo(file); }
  catch(e){ if(msgEl) msgEl.innerHTML = '<p class="esp-error">Le logo n\'a pas pu être envoyé : ' + escapeHtml(e.message) + '. Vérifiez votre connexion et réessayez.</p>'; return; }
  try {
    const ok = await espEtabUpdateLogoRPC(url);
    if(!ok){ if(msgEl) msgEl.innerHTML = '<p class="esp-error">Le logo a été envoyé mais n\'a pas pu être enregistré sur votre fiche (fiche introuvable). Rechargez la page puis réessayez.</p>'; return; }
    await espEtabRefreshOwnAndDashboard();
  } catch(e){
    if(e.espSessionInvalid) return;
    if(msgEl) msgEl.innerHTML = '<p class="esp-error">Le logo n\'a pas pu être enregistré : ' + escapeHtml(e.message) + '</p>';
  }
}
async function espEtabRemoveLogo(){
  if(!_espEtabOwn) return;
  try {
    const ok = await espEtabUpdateLogoRPC(null);
    if(!ok) return;
    await espEtabRefreshOwnAndDashboard();
  } catch(e){}
}

// ---------------- Localisation (modifiable après inscription, pour compléter les fiches existantes) ----------------
function espEtabEditUpdateVilleOptions(){
  const regionSelect = document.getElementById('esp-etab-edit-region');
  const villeSelect = document.getElementById('esp-etab-edit-ville');
  if(!regionSelect || !villeSelect) return;
  const villes = espVillesPourRegion(regionSelect.value);
  villeSelect.innerHTML = villes.map(v => `<option value="${escapeHtml(v)}">${escapeHtml(v)}</option>`).join('')
    + '<option value="__autre__">Autre (préciser)</option>';
  espEtabEditToggleVilleAutre();
}
function espEtabEditToggleVilleAutre(){
  const villeSelect = document.getElementById('esp-etab-edit-ville');
  const row = document.getElementById('esp-etab-edit-ville-autre-row');
  if(!villeSelect || !row) return;
  row.style.display = villeSelect.value === '__autre__' ? '' : 'none';
}
async function espEtabSaveLocalisation(){
  const msgEl = document.getElementById('esp-etab-localisation-msg');
  const region = document.getElementById('esp-etab-edit-region').value;
  const villeSelect = document.getElementById('esp-etab-edit-ville');
  const ville = villeSelect.value === '__autre__' ? document.getElementById('esp-etab-edit-ville-autre').value.trim() : villeSelect.value;
  const quartier = document.getElementById('esp-etab-edit-quartier').value.trim();
  if(!ville){
    msgEl.innerHTML = '<p class="esp-error">La ville est obligatoire.</p>';
    return;
  }
  msgEl.innerHTML = '<p class="esp-sub" style="margin:6px 0 0;">Enregistrement...</p>';
  try {
    const ok = await espEtabUpdateLocalisationRPC(region, ville, quartier);
    if(!ok){ msgEl.innerHTML = '<p class="esp-error">Action impossible (limite atteinte ou accès refusé).</p>'; return; }
    await espEtabRefreshOwnAndDashboard();
  } catch(e){
    if(e.espSessionInvalid) return;
    msgEl.innerHTML = '<p class="esp-error">Erreur : ' + escapeHtml(e.message) + '</p>';
  }
}
