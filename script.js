// --- SÉLECTION DOM ---
const userDescription = document.getElementById('userDescription');
const aiToggle = document.getElementById('aiToggle');
const btnGenerate = document.getElementById('btnGenerate');
const generatedImage = document.getElementById('generatedImage');
const imageContainer = document.getElementById('imageContainer');
const statusText = document.getElementById('statusText');
const loaderSpinner = document.querySelector('.loader-spinner');
const btnText = document.querySelector('.btn-text');
const finalPromptBox = document.getElementById('finalPromptBox');
const finalPromptText = document.getElementById('finalPromptText');
const historyGrid = document.getElementById('historyGrid');

// --- CONFIGURATION QUALITÉ ---
// Ces mots-clés sont ajoutés silencieusement pour forcer le réalisme
const qualityBooster = ", hyper-realistic, 8k resolution, cinematic lighting, intricate details, sharp focus, photography, HDR, unreal engine 5 render, masterpiece, professional photography, depth of field";

// --- FONCTIONS UTILITAIRES ---

// 1. Fonction pour générer le prompt textuel
async function getFinalPrompt(originalText) {
    if (!aiToggle.checked) {
        return originalText;
    }

    statusText.textContent = "L'IA améliore la description...";
    // On demande à l'IA d'être très descriptive sur la lumière et la texture
    const systemInstruction = "You are a professional photographer. Rewrite this description into a highly detailed image prompt (in English). Focus strictly on visual details, lighting, and textures. Do not include introduction. Prompt: ";
    
    try {
        const response = await fetch(`https://text.pollinations.ai/${encodeURIComponent(systemInstruction + originalText)}`);
        if (!response.ok) throw new Error("Erreur IA Texte");
        return await response.text();
    } catch (e) {
        console.warn("Échec IA texte, utilisation original", e);
        return originalText;
    }
}

// 2. Fonction Historique
function addToHistory(imageUrl) {
    const div = document.createElement('div');
    div.className = 'history-item';
    const img = document.createElement('img');
    img.src = imageUrl;
    img.alt = "Historique";
    
    div.onclick = () => {
        generatedImage.src = imageUrl;
        generatedImage.classList.remove('hidden');
        imageContainer.classList.remove('empty');
        statusText.textContent = "Image chargée depuis l'historique";
    };

    div.appendChild(img);
    historyGrid.insertBefore(div, historyGrid.firstChild);
}

// --- LOGIQUE PRINCIPALE ---

btnGenerate.addEventListener('click', async () => {
    const text = userDescription.value.trim();
    if (!text) { alert("Décrivez quelque chose d'abord !"); return; }

    // UI Loading
    btnGenerate.disabled = true;
    btnText.textContent = "Création HD...";
    loaderSpinner.classList.remove('hidden');
    generatedImage.classList.add('hidden');
    imageContainer.classList.add('empty');
    statusText.textContent = "Initialisation...";
    finalPromptBox.classList.add('hidden');

    try {
        // ÉTAPE 1 : PROMPT DE BASE
        let basePrompt = await getFinalPrompt(text);
        
        // Affichage pour l'utilisateur (sans le code technique pour rester lisible)
        finalPromptText.textContent = basePrompt;
        finalPromptBox.classList.remove('hidden');

        // ÉTAPE 2 : INJECTION DE QUALITÉ (Le Secret)
        // On combine le prompt de l'utilisateur + nos mots-clés magiques
        const technicalPrompt = basePrompt + qualityBooster;

        statusText.textContent = "Rendu Haute Définition (Flux)...";
        
        // Paramètres optimisés pour la qualité
        const seed = Math.floor(Math.random() * 100000);
        const width = 1280; // Largeur HD
        const height = 720; // Hauteur HD
        const model = 'flux'; // Le meilleur modèle

        // On construit l'URL avec le prompt technique
        // Note: j'ai retiré 'enhance=true' car notre 'qualityBooster' fait un meilleur travail manuellement
        const imageUrl = `https://image.pollinations.ai/prompt/${encodeURIComponent(technicalPrompt)}?model=${model}&width=${width}&height=${height}&seed=${seed}&nologo=true`;

        // Préchargement
        const imgObj = new Image();
        imgObj.src = imageUrl;

        imgObj.onload = () => {
            generatedImage.src = imageUrl;
            generatedImage.classList.remove('hidden');
            imageContainer.classList.remove('empty');
            
            addToHistory(imageUrl);

            statusText.textContent = "✨ Rendu terminé !";
            resetButton();
        };

        imgObj.onerror = () => {
            throw new Error("Erreur chargement image");
        };

    } catch (error) {
        console.error(error);
        statusText.textContent = "Erreur : " + error.message;
        resetButton();
    }
});

function resetButton() {
    btnGenerate.disabled = false;
    btnText.textContent = "Générer l'œuvre";
    loaderSpinner.classList.add('hidden');
}