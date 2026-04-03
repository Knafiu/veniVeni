import { useState } from "react";
import "./App.css";

function App() {
  const [catInfo, setCatInfo] = useState(null);
  const [banList, setBanList] = useState([]);
  const [history, setHistory] = useState([]);

  const API_URL =
    "https://api.thecatapi.com/v1/images/search?limit=10&has_breeds=1&api_key=live_78zbrgo5B0Y5vOdZ9BB9aJzYbcgK0BCHLOyNxaiBreykfifI8DA9xIoB1d12Iy7q";

  async function getJSON() {
    const response = await fetch(API_URL);
    const json = await response.json();
    return json;
  }

  function isBanned(cat) {
    return (
      banList.includes(cat.name) ||
      banList.includes(cat.origin) ||
      banList.includes(cat.lifeSpan) ||
      banList.includes(cat.altNames)
    );
  }

  async function handleDiscover() {
    try {
      const data = await getJSON();

      let validCat = null;

      for (let i = 0; i < data.length; i++) {
        const item = data[i];

        if (!item.breeds || item.breeds.length === 0) continue;

        const breed = item.breeds[0];

        const currentCat = {
          id: item.id,
          cat_img: item.url,
          name: breed.name || "Unknown",
          origin: breed.origin || "Unknown",
          lifeSpan: breed.life_span || "Unknown",
          altNames: breed.alt_names || "None",
          weight: breed.weight?.imperial || "Unknown",
        };

        if (!isBanned(currentCat)) {
          validCat = currentCat;
          break;
        }
      }

      if (validCat) {
        setCatInfo(validCat);
        setHistory((prev) => [validCat, ...prev]);
      } else {
        alert("No cats found that match your current ban list. Try removing some banned attributes.");
      }
    } catch (error) {
      console.error("Error fetching cat data:", error);
    }
  }

  function toggleBan(value) {
    if (!value || value === "Unknown" || value === "None") return;

    setBanList((prev) =>
      prev.includes(value)
        ? prev.filter((item) => item !== value)
        : [...prev, value]
    );
  }

  return (
    <div className="app">
      <div className="left-panel">
        <h2>Who have we seen so far?</h2>
        <div className="history-list">
          {history.map((cat, index) => (
            <div key={`${cat.id}-${index}`} className="history-card">
              <img src={cat.cat_img} alt={cat.name} />
              <p>{cat.name}</p>
            </div>
          ))}
        </div>
      </div>

      <div className="main-content">
        <div className="overlay-card">
          <h1>Trippin' on Cats</h1>
          <p>Discover cats from your wildest dreams!</p>

          {catInfo && (
            <>
              <h2>{catInfo.name}</h2>

              <div className="attribute-buttons">
                <button onClick={() => toggleBan(catInfo.lifeSpan)}>
                  Life Span: {catInfo.lifeSpan}
                </button>

                <button onClick={() => toggleBan(catInfo.origin)}>
                  Origin: {catInfo.origin}
                </button>

                <button onClick={() => toggleBan(catInfo.altNames)}>
                  Alt Names: {catInfo.altNames}
                </button>
              </div>
              <div>
              <img
                className="cat-image"
                src={catInfo.cat_img}
                alt={catInfo.name}
              />
              </div>
              
            </>
          )}

          <button className="discover-btn" onClick={handleDiscover}>
            Discover!
          </button>
        </div>
      </div>

      <div className="right-panel">
        <h2>Ban List</h2>
        <p>Select an attribute in your listing to ban it</p>

        <div className="ban-list">
          {banList.map((item, index) => (
            <button key={index} className="ban-item" onClick={() => toggleBan(item)}>
              {item}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}

export default App;