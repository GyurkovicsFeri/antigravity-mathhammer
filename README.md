# MathHammer 40k - Test Antigravity Agent mode

A premium, high-performance tactical probability engine for **Warhammer 40,000 10th Edition**. This application allows players to simulate complex combat resolutions across multiple units and weapons with real-time statistical feedback and visualizations.

![MathHammer 40k UI](https://raw.githubusercontent.com/feri/wh40k/main/preview.png)

## 🚀 Features

- **Multi-Unit Simulation**: Add entire squads with varied weapon profiles targeting a single profile.
- **10th Edition Special Rules**:
  - **Lethal Hits**: Automatic wounds on critical hits.
  - **Sustained Hits (X)**: Extra hits on critical hits.
  - **Devastating Wounds**: Critical wounds bypass all saves.
  - **Feel No Pain (X+)**: Post-damage protection simulation.
  - **Damage Modifiers**: Support for -1 damage and half-damage traits.
- **Space Marine Special Rules**: Integrated support for **Oath of Moment** (Full Hit Rerolls & +1 to Wound).
- **Data Visualization**: Real-time bar charts showing damage contribution per weapon.
- **Save/Load System**: Export and import your unit configurations as JSON files.
- **Premium Aesthetics**: High-contrast, accessibility-focused dark theme using Shadcn UI and Lucide icons.

## 🛠️ Tech Stack

- **Framework**: [React 19](https://react.dev/) + [Vite](https://vitejs.dev/)
- **Styling**: [Tailwind CSS 4](https://tailwindcss.com/)
- **Components**: [Shadcn UI](https://ui.shadcn.com/)
- **Icons**: [Lucide React](https://lucide.dev/)
- **Charts**: [Recharts](https://recharts.org/)

## 📦 Getting Started

1. **Clone the repository**:
   ```bash
   git clone https://github.com/feri/wh40k.git
   cd wh40k
   ```

2. **Install dependencies**:
   ```bash
   npm install
   ```

3. **Run the development server**:
   ```bash
   npm run dev
   ```

4. **Build for production**:
   ```bash
   npm run build
   ```

## 📜 License

This project is licensed under the [MIT License](LICENSE).
