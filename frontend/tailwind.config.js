export default {
  content: ["./index.html", "./src/**/*.{js,jsx}"],
  theme: {
    extend: {
      colors: {
        ink: "#172033",
        panel: "#f7f9fc",
        line: "#d9e1ec",
        good: "#198754",
        warn: "#c27c0e",
        bad: "#c93434"
      },
      boxShadow: {
        soft: "0 10px 30px rgba(19, 34, 59, 0.08)"
      }
    }
  },
  plugins: []
};
