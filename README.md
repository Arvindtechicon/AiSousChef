
  # 🍳 AI SOUS CHEF
  ### Elevate your cooking with the power of Google Gemini 1.5 Flash

  [![Vite](https://img.shields.io/badge/Vite-6.2.0-646CFF?logo=vite&logoColor=white)](https://vitejs.dev/)
  [![React](https://img.shields.io/badge/React-19.0.0-61DAFB?logo=react&logoColor=black)](https://react.dev/)
  [![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-4.0-38B2AC?logo=tailwind-css&logoColor=white)](https://tailwindcss.com/)
  [![Gemini API](https://img.shields.io/badge/Gemini_API-AI_Powered-4285F4?logo=google-gemini&logoColor=white)](https://ai.google.dev/)

  **AI Sous Chef** is a modern, intelligent culinary assistant that transforms whatever is in your pantry into gourmet recipes. Built with a sleek Bento-grid aesthetic, it uses the latest Gemini AI models to generate personalized cooking instructions and matching YouTube tutorials.
</div>

---

## 🏗️ Architecture Flow

The following diagram illustrates the high-level architecture and data flow of the application:

```mermaid
graph TD
    User([User]) -->|Inputs Ingredients & Prefs| UI[React 19 Frontend]
    UI -->|API Request| GenService[Gemini Integration Service]
    
    subgraph "AI Intelligence Layer"
        GenService -->|Query| AIModel{Gemini 1.5 Flash}
        AIModel -->|Tool Call| SearchTool[Google Search Tool]
        SearchTool -->|Video Results| AIModel
        AIModel -->|JSON Response| GenService
    end

    GenService -->|Validate & Stream| UI
    UI -->|Render| Results[Recipe Bento Grid]
    
    Results -->|Interact| Details[Recipe Modal + YouTube Player]

    %% Styling
    style UI fill:#FAF9F6,stroke:#0D2B1D,stroke-width:2px
    style AIModel fill:#4285F4,stroke:#fff,stroke-width:2px,color:#fff
    style SearchTool fill:#34A853,stroke:#fff,stroke-width:2px,color:#fff
    style GenService fill:#646CFF,stroke:#fff,stroke-width:2px,color:#fff
```

---

## 🚀 Key Features

- **🧠 Intelligent Recipe Generation**: Uses Gemini 1.5 Flash to generate creative recipes based on your specific ingredients.
- **🌱 Diet Preferences**: Choose between **Veg** and **Non-Veg** options with a single click.
- **🎥 Integrated Tutorials**: Automatically finds real, high-quality YouTube tutorials for every generated recipe.
- **⚡ Performance First**: Powered by Vite 6 and React 19 for a lightning-fast user experience.
- **🎨 Bento UI Design**: A stunning, responsive interface with custom "Bento Shadows" and glassmorphism.
- **🛡️ Reliability**: implemented exponential backoff and automatic model failover (Flash 3 Preview → Flash Latest).

---

## 🛠️ Tech Stack

| Layer | Technologies |
| :--- | :--- |
| **Framework** | [React 19](https://react.dev/), [TypeScript](https://www.typescriptlang.org/) |
| **Build Tool** | [Vite 6](https://vite.dev/) |
| **AI Engine** | [Google Gemini AI SDK](https://ai.google.dev/) |
| **Styling** | [Tailwind CSS 4.0](https://tailwindcss.com/) |
| **Animations** | [Framer Motion](https://www.framer.com/motion/) |
| **Icons** | [Lucide React](https://lucide.dev/) |

---

## 📖 How to Use

### 1. Setup Environment
Rename `.env.example` to `.env` and add your Gemini API Key:
```env
GEMINI_API_KEY=your_api_key_here
```

### 2. Installation
```bash
npm install
```

### 3. Start Development
```bash
npm run dev
```

### 🏮 Example Usage
1. **Enter Ingredients**: Type "Tomato, Basil, Pasta" into the pantry input.
2. **Set Preference**: Toggled the "Veg" switch.
3. **Cook**: Hit the "Generate" button.
4. **Watch & Learn**: Click "Watch Tutorial" to see a matching video or "View Instructions" for step-by-step guidance.

---

## 📂 Project Structure

```bash
src/
├── components/     # UI Components (Input, Cards, Modals)
├── lib/            # Core Logic (Gemini API, Voice hooks)
├── types/          # TypeScript interface definitions
├── App.tsx         # Main Application Entry
└── index.css       # Global styles & Tailwind 4.0 configuration
```

---

<div align="center">
  <p>Built with ❤️ by <b>Aravind S Gudi</b></p>
  <p><i>Turn your kitchen into a 5-star restaurant.</i></p>
</div>
