import { useState } from "react";

function App() {
  const [result, setResult] = useState("");

  async function callApi(
    path: string,
    method = "GET",
    body?: object
  ) {
    try {
      const response = await fetch(path, {
        method,

        headers: body
          ? { "Content-Type": "application/json" }
          : undefined,

        body: body
          ? JSON.stringify(body)
          : undefined
      });

      const data = await response.json();

      setResult(
        JSON.stringify(
          { status: response.status, data },
          null,
          2
        )
      );
    } catch (error) {
      setResult(String(error));
    }
  }

  return (
    <main>
      <h1>Architecture Lab</h1>

      <button onClick={() => callApi("/api/health")}>
        Health
      </button>

      <button onClick={() => callApi("/api/ready")}>
        Database
      </button>

      <button
        onClick={() =>
          callApi("/api/probe", "POST", {
            message: "Hello from React"
          })
        }
      >
        Write Database
      </button>

      <button
        onClick={() =>
          callApi("/api/session", "POST")
        }
      >
        Increment Session
      </button>

      <button
        onClick={() => callApi("/api/session")}
      >
        Read Session
      </button>

      <pre>{result}</pre>
    </main>
  );
}

export default App;