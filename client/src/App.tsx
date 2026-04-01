import Header from "./components/Header/Header"
import Sidebar from "./components/Sidebar/Sidebar"
import DesignHeader from "./components/DesignHeader/DesignHeader"
import MainDesignSpace from "./components/MainDesignSpace/MainDesignSpace"
import MainCanvas from "./components/MainCanvas/MainCanvas"
import { useState } from "react"
import { CanvasItem } from "./components/MainCanvas/MainCanvas"
import { Routes, Route } from "react-router-dom"
import LoginPage from "./Views/Auth/LoginPage.tsx"
import SignupPage from "./Views/Auth/SignupPage.tsx"
import ForgotPasswordPage from "./Views/Auth/ForgotPasswordPage.tsx"

let nextId = 3;

function Editor() {
  const [canvasItems, setCanvasItems] = useState<CanvasItem[]>([
    { id: 1, text: 'Text',  fontSize: 40, fontWeight: 400 },
    { id: 2, text: 'Title', fontSize: 40, fontWeight: 700 },
  ])

  const addTextItem = (text: string, fontSize: number, fontWeight: number) => {
    setCanvasItems(prev => [...prev, { id: nextId++, text, fontSize, fontWeight }])
  }

  return (
    <div className="app-container">
      <Header />
      <div className="content-wrapper">
        <Sidebar addTextItem={addTextItem} />
        <div className="main-design-wrapper">
          <DesignHeader />
          <MainDesignSpace>
            <MainCanvas items={canvasItems} />
          </MainDesignSpace>
        </div>
      </div>
    </div>
  )
}

function App() {
  return (
    <Routes>
      <Route path="/" element={<Editor />} />
      <Route path="/login" element={<LoginPage />} />
      <Route path="/signup" element={<SignupPage />} />
      <Route path="/forgot-password" element={<ForgotPasswordPage />} />
    </Routes>
  )
}

export default App
