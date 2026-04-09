import "chart.js/auto"
import './App.css'
import { Chart } from "react-chartjs-2"
import { useState } from "react"
import Home from "./components/Home"

function App() {
  const [currentLoad, setCurrentLoad] = useState(1);
  const [showChartOptions, setShowChartOptions] = useState(false);
  const [currentPage, setCurrentPage] = useState('home');

  const handleHomeClick = () => {
    setCurrentPage('home');
    setCurrentLoad(null);
  };

  const handleChartsClick = () => {
    setShowChartOptions(!showChartOptions);
    setCurrentPage('charts');
  };

  const handleLoadClick = (load) => {
    setCurrentLoad(load);
    setCurrentPage('charts');
  };

  return (
     <div className="App">
     <nav className="side-nav">
      <h1>Energy Tracker</h1>
      <ul>
        <li onClick={handleHomeClick}>home</li>
        <li onClick={handleChartsClick}>charts</li>
        {showChartOptions && (
          <ul className="chart-options">
            <li onClick={() => handleLoadClick(1)}>Load 1</li>
            <li onClick={() => handleLoadClick(2)}>Load 2</li>
            <li onClick={() => handleLoadClick(3)}>Load 3</li>
          </ul>
        )}
        <li>usage</li>
        <li>settings</li>
      </ul>
     </nav>
      <main>
        <Home currentLoad={currentLoad} currentPage={currentPage} />
      </main>
     </div>
  )
}

export default App
