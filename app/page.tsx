"use client"

import React, { useRef, useState, useEffect } from "react"
import { useTheme } from "next-themes"
import { exportToPDF } from "@/lib/pdf-exporter"
import {
  Bold,
  Italic,
  Underline,
  Strikethrough,
  AlignLeft,
  AlignCenter,
  AlignRight,
  AlignJustify,
  List,
  ListOrdered,
  Image,
  Link,
  Table,
  Undo2,
  Redo2,
  Printer,
  Download,
  Trash2,
  FileText,
  FileDown,
  Maximize2,
  Minimize2,
  Sun,
  Moon,
  ChevronDown,
  Check,
  Sparkles,
  HelpCircle,
  Plus,
  RefreshCw,
  Scissors
} from "lucide-react"

// Available pre-set colors for text
const TEXT_COLORS = [
  { name: "Charcoal", value: "#1f2937" },
  { name: "Royal Blue", value: "#2563eb" },
  { name: "Crimson", value: "#dc2626" },
  { name: "Forest Green", value: "#16a34a" },
  { name: "Golden Amber", value: "#d97706" },
  { name: "Deep Purple", value: "#7c3aed" },
]

// Available pre-set colors for text highlight (background)
const HIGHLIGHT_COLORS = [
  { name: "None", value: "transparent" },
  { name: "Yellow Glow", value: "#fef08a" },
  { name: "Mint Glow", value: "#bbf7d0" },
  { name: "Sky Glow", value: "#bfdbfe" },
  { name: "Lavender Glow", value: "#e9d5ff" },
  { name: "Rose Glow", value: "#fecdd3" },
]

// Font Families
const FONT_FAMILIES = [
  { name: "Inter (Sans-Serif)", value: "var(--font-sans), sans-serif" },
  { name: "Georgia (Serif)", value: "Georgia, serif" },
  { name: "Garamond (Classic Serif)", value: "Garamond, 'Times New Roman', serif" },
  { name: "Courier New (Monospace)", value: "'Courier New', Courier, monospace" },
  { name: "Trebuchet MS", value: "'Trebuchet MS', sans-serif" },
  { name: "Impact (Bold Headings)", value: "Impact, Haettenschweiler, sans-serif" },
]

// Font Sizes
const FONT_SIZES = [
  { name: "12px (Small)", value: "12px" },
  { name: "14px (Body Small)", value: "14px" },
  { name: "16px (Body)", value: "16px" },
  { name: "18px (Body Large)", value: "18px" },
  { name: "20px (Heading 3)", value: "20px" },
  { name: "24px (Heading 2)", value: "24px" },
  { name: "32px (Heading 1)", value: "32px" },
  { name: "48px (Title)", value: "48px" },
]

// Document margins
const MARGINS = {
  normal: "p-16", // 4rem (approx 1 inch / 25mm)
  narrow: "p-8",  // 2rem (approx 0.5 inch / 13mm)
  wide: "p-24",   // 6rem (approx 1.5 inch / 38mm)
}

// Templates to preload
const TEMPLATES = {
  blank: `
    <h1 style="font-family: var(--font-sans), sans-serif; font-size: 32px; color: #1f2937; text-align: center; margin-bottom: 24px;">Untitled Document</h1>
    <p style="font-family: var(--font-sans), sans-serif; font-size: 16px; color: #1f2937; line-height: 1.6;">Start typing here...</p>
  `,
  resume: `
    <h1 style="font-family: var(--font-sans), sans-serif; font-size: 32px; color: #2563eb; font-weight: bold; text-align: center; margin-bottom: 4px;">JOHN DOE</h1>
    <p style="text-align: center; font-size: 14px; color: #4b5563; margin-bottom: 20px;">Email: john.doe@example.com | Phone: (123) 456-7890 | Web: github.com/johndoe</p>
    <hr style="border: 0; border-top: 2px solid #2563eb; margin-bottom: 20px;"/>
    
    <h2 style="font-family: var(--font-sans), sans-serif; font-size: 20px; color: #1f2937; font-weight: bold; margin-top: 20px; margin-bottom: 10px;">PROFESSIONAL SUMMARY</h2>
    <p style="font-size: 14px; color: #374151; line-height: 1.6;">Highly skilled Software Engineer with 5+ years of experience in building modern web applications. Proficient in React, Next.js, and Node.js with a passion for visually outstanding designs and high-performance applications.</p>
    
    <h2 style="font-family: var(--font-sans), sans-serif; font-size: 20px; color: #1f2937; font-weight: bold; margin-top: 20px; margin-bottom: 10px;">EXPERIENCE</h2>
    <p style="font-size: 14px; font-weight: bold; margin-bottom: 2px; color: #1f2937;">Senior Web Developer — TechCorp Inc. <span style="float: right; font-weight: normal; color: #6b7280;">2024 - Present</span></p>
    <ul style="font-size: 14px; color: #374151; line-height: 1.6; margin-left: 20px; list-style-type: disc;">
      <li>Led a team of 4 frontend engineers to rebuild the enterprise dashboard in Next.js, increasing performance by 40%.</li>
      <li>Implemented fully responsive layout systems using custom styling systems.</li>
    </ul>
    
    <p style="font-size: 14px; font-weight: bold; margin-top: 12px; margin-bottom: 2px; color: #1f2937;">Software Engineer — ByteLabs <span style="float: right; font-weight: normal; color: #6b7280;">2021 - 2024</span></p>
    <ul style="font-size: 14px; color: #374151; line-height: 1.6; margin-left: 20px; list-style-type: disc;">
      <li>Developed and optimized React components for a high-traffic SaaS landing product.</li>
      <li>Cooperated with designers to build premium animations and interactive interfaces.</li>
    </ul>
    
    <h2 style="font-family: var(--font-sans), sans-serif; font-size: 20px; color: #1f2937; font-weight: bold; margin-top: 20px; margin-bottom: 10px;">EDUCATION</h2>
    <p style="font-size: 14px; font-weight: bold; color: #1f2937;">B.S. in Computer Science <span style="float: right; font-weight: normal; color: #6b7280;">2017 - 2021</span></p>
    <p style="font-size: 14px; color: #4b5563;">State University of Technology</p>
  `,
  letter: `
    <p style="text-align: right; font-size: 14px; color: #4b5563;">July 6, 2026</p>
    <p style="font-weight: bold; font-size: 14px; color: #1f2937;">Sender Name</p>
    <p style="font-size: 14px; color: #4b5563; line-height: 1.2;">123 Business Rd<br/>City, ST 12345</p>
    
    <br/>
    <p style="font-weight: bold; font-size: 14px; color: #1f2937;">Recipient Name</p>
    <p style="font-size: 14px; color: #4b5563; line-height: 1.2;">456 Corporate Ave<br/>City, ST 67890</p>
    
    <br/>
    <p style="font-size: 16px; font-weight: bold; color: #1f2937;">Subject: Professional Business Letter Proposal</p>
    
    <br/>
    <p style="font-size: 14px; color: #1f2937;">Dear Recipient Name,</p>
    <p style="font-size: 14px; color: #1f2937; line-height: 1.6; text-indent: 30px;">I am writing to express my strong interest in entering a collaborative partnership with your esteemed organization. Over the past few months, we have developed a suite of interactive, state-of-the-art document editing systems designed to improve office workflow and output quality.</p>
    <p style="font-size: 14px; color: #1f2937; line-height: 1.6; text-indent: 30px;">Our client-side Rich Text workspace, powered by next-generation components, enables users to copy content from PDFs and Word documents seamlessly, preserving sizes, colors, and styles without requiring complicated setup procedures or backend databases.</p>
    <p style="font-size: 14px; color: #1f2937; line-height: 1.6; text-indent: 30px;">I look forward to discussing how we can work together to achieve mutually beneficial growth. Thank you for your time and consideration.</p>
    
    <br/>
    <p style="font-size: 14px; color: #1f2937;">Sincerely,</p>
    <br/>
    <p style="font-weight: bold; font-size: 14px; color: #1f2937; margin-bottom: 2px;">Sender Name</p>
    <p style="font-size: 12px; color: #6b7280;">Managing Director</p>
  `
}

export default function WorkspacePage() {
  const { theme, setTheme } = useTheme()
  const editorRef = useRef<HTMLDivElement>(null)
  const fileInputRef = useRef<HTMLInputElement>(null)
  const savedSelectionRef = useRef<Range | null>(null)

  // All state declarations first
  const [mounted, setMounted] = useState(false)
  const [selectedImg, setSelectedImg] = useState<HTMLImageElement | null>(null)
  const [imgRect, setImgRect] = useState<{ top: number; left: number; width: number; height: number } | null>(null)
  const [activeResize, setActiveResize] = useState<{
    img: HTMLImageElement;
    startX: number;
    startY: number;
    startWidth: number;
    startHeight: number;
  } | null>(null)

  // Document states
  const [docTitle, setDocTitle] = useState("AuraDoc - Premium Document")
  const [margin, setMargin] = useState<keyof typeof MARGINS>("normal")
  const [selectedFont, setSelectedFont] = useState(FONT_FAMILIES[0].value)
  const [selectedSize, setSelectedSize] = useState("16px")
  const [selectedColor, setSelectedColor] = useState("#1f2937")
  const [selectedHighlight, setSelectedHighlight] = useState("transparent")
  
  const [pasteMode, setPasteMode] = useState<"format" | "text">("format")
  const [isFullscreen, setIsFullscreen] = useState(false)
  const [zoom, setZoom] = useState(100)
  const [isExporting, setIsExporting] = useState(false)
  const [showColorPicker, setShowColorPicker] = useState(false)
  const [showHighlightPicker, setShowHighlightPicker] = useState(false)
  
  // Document stats
  const [wordCount, setWordCount] = useState(0)
  const [charCount, setCharCount] = useState(0)
  const [readTime, setReadTime] = useState(0)
  const [hasUnsavedChanges, setHasUnsavedChanges] = useState(false)

  // Bulk titles state variables
  const [bulkTitlesText, setBulkTitlesText] = useState("")
  const [isBulkExporting, setIsBulkExporting] = useState(false)
  const [bulkProgress, setBulkProgress] = useState({ current: 0, total: 0, title: "" })

  // Selection helpers
  const saveSelection = () => {
    if (typeof window === "undefined") return
    const selection = window.getSelection()
    if (selection && selection.rangeCount > 0) {
      savedSelectionRef.current = selection.getRangeAt(0)
    }
  }

  const restoreSelection = () => {
    if (typeof window === "undefined" || !savedSelectionRef.current) return
    const selection = window.getSelection()
    if (selection) {
      selection.removeAllRanges()
      selection.addRange(savedSelectionRef.current)
    }
  }

  // Document management handlers
  const handleContentChange = () => {
    if (editorRef.current) {
      localStorage.setItem("auradoc_editor_content", editorRef.current.innerHTML)
      setHasUnsavedChanges(true)
      updateStats()
    }
  }

  const handleTitleChange = (newTitle: string) => {
    setDocTitle(newTitle)
    localStorage.setItem("auradoc_editor_title", newTitle)
    setHasUnsavedChanges(true)
  }

  const updateStats = () => {
    if (!editorRef.current) return
    const text = editorRef.current.innerText || ""
    const cleanedText = text.trim()
    const words = cleanedText ? cleanedText.split(/\s+/).length : 0
    const chars = text.length
    const readingTime = Math.ceil(words / 200) // approx 200 wpm
    
    setWordCount(words)
    setCharCount(chars)
    setReadTime(readingTime)
  }

  // Resizing bounds calculations helper
  const updateImgRect = () => {
    if (!selectedImg || !editorRef.current) return
    const editor = editorRef.current
    const parent = editor.parentElement
    if (!parent) return

    const editorBounds = editor.getBoundingClientRect()
    const imgBounds = selectedImg.getBoundingClientRect()
    const parentBounds = parent.getBoundingClientRect()

    setImgRect({
      top: imgBounds.top - parentBounds.top + parent.scrollTop,
      left: imgBounds.left - parentBounds.left + parent.scrollLeft,
      width: imgBounds.width,
      height: imgBounds.height,
    })
  }

  // Hook 1: LocalStorage Mount Loader
  useEffect(() => {
    setMounted(true)
    if (typeof window !== "undefined") {
      const savedContent = localStorage.getItem("auradoc_editor_content")
      const savedTitle = localStorage.getItem("auradoc_editor_title")
      const savedMargin = localStorage.getItem("auradoc_editor_margin")
      
      if (editorRef.current) {
        editorRef.current.innerHTML = savedContent || TEMPLATES.blank
      }
      if (savedTitle) setDocTitle(savedTitle)
      if (savedMargin) setMargin(savedMargin as keyof typeof MARGINS)
      
      updateStats()
    }
  }, [])

  // Hook 2: Selected Image Mutation & Bounds Watcher
  useEffect(() => {
    if (selectedImg) {
      updateImgRect()
      const observer = new MutationObserver(updateImgRect)
      observer.observe(selectedImg, { attributes: true, attributeFilter: ["style"] })
      
      const handleScrollAndResize = () => {
        updateImgRect()
      }
      
      window.addEventListener("resize", handleScrollAndResize)
      editorRef.current?.addEventListener("scroll", handleScrollAndResize)
      
      return () => {
        observer.disconnect()
        window.removeEventListener("resize", handleScrollAndResize)
        editorRef.current?.removeEventListener("scroll", handleScrollAndResize)
      }
    } else {
      setImgRect(null)
    }
  }, [selectedImg])

  // Hook 3: Mouse Resize Controller
  useEffect(() => {
    if (!activeResize) return

    const handleMouseMove = (e: MouseEvent) => {
      const scale = zoom / 100
      const deltaX = (e.clientX - activeResize.startX) / scale
      
      const aspect = activeResize.startWidth / activeResize.startHeight
      const newWidth = Math.max(50, activeResize.startWidth + deltaX)
      const newHeight = newWidth / aspect

      activeResize.img.style.width = `${newWidth}px`
      activeResize.img.style.height = `${newHeight}px`
      
      updateImgRect()
    }

    const handleMouseUp = () => {
      setActiveResize(null)
      handleContentChange()
    }

    window.addEventListener("mousemove", handleMouseMove)
    window.addEventListener("mouseup", handleMouseUp)

    return () => {
      window.removeEventListener("mousemove", handleMouseMove)
      window.removeEventListener("mouseup", handleMouseUp)
    }
  }, [activeResize, zoom])

  // Hook 4: Click Outside Deselection
  useEffect(() => {
    const handleOutsideClick = (e: MouseEvent) => {
      const target = e.target as HTMLElement
      if (
        target &&
        target.tagName !== "IMG" &&
        !target.closest(".resizable-overlay-container") &&
        !target.closest("button") &&
        !target.closest("select")
      ) {
        setSelectedImg(null)
      }
    }
    window.addEventListener("click", handleOutsideClick)
    return () => {
      window.removeEventListener("click", handleOutsideClick)
    }
  }, [])

  // Formatting runner helper
  const execFormat = (command: string, value: string = "") => {
    if (typeof document === "undefined") return
    
    // Ensure styles are written using modern inline CSS instead of old font tags
    document.execCommand("styleWithCSS", false, "true")
    document.execCommand(command, false, value)
    
    if (editorRef.current) {
      editorRef.current.focus()
    }
    handleContentChange()
  }

  // Selection styling helper for exact sizing/families
  const applySelectionStyle = (styleName: string, styleValue: string) => {
    if (typeof window === "undefined") return
    
    const selection = window.getSelection()
    if (!selection || selection.rangeCount === 0 || selection.toString() === "") {
      // Fallback: Apply on the editor directly or wait for cursor
      execFormat(styleName === "font-family" ? "fontName" : "fontSize", styleValue)
      return
    }
    
    const range = selection.getRangeAt(0)
    const span = document.createElement("span")
    span.style.setProperty(styleName, styleValue)
    
    try {
      range.surroundContents(span)
    } catch (e) {
      // Complex multi-node selection fallback
      const htmlContent = range.cloneContents()
      const tempDiv = document.createElement("div")
      tempDiv.appendChild(htmlContent)
      const wrappedHTML = `<span style="${styleName}: ${styleValue}">${tempDiv.innerHTML}</span>`
      document.execCommand("insertHTML", false, wrappedHTML)
    }

    if (editorRef.current) {
      editorRef.current.focus()
    }
    handleContentChange()
  }

  // Handle PDF/Rich-text Paste events
  const handlePaste = (e: React.ClipboardEvent<HTMLDivElement>) => {
    // If set to text paste only, strip all formats
    if (pasteMode === "text") {
      e.preventDefault()
      const text = e.clipboardData.getData("text/plain")
      document.execCommand("insertText", false, text)
      return
    }

    // Default HTML paste retains PDF styles. But let's intercept to show formatting notice
    // and make sure styles don't get stripped.
    const htmlData = e.clipboardData.getData("text/html")
    if (htmlData) {
      // We can inspect or clean up pasted styles here if necessary,
      // but browser's native pasting handles complex nested styles extremely well.
      // We'll let it flow natively but trigger auto-save right after.
      setTimeout(() => {
        handleContentChange()
      }, 50)
    }
  }

  // Load a document template
  const loadTemplate = (key: keyof typeof TEMPLATES) => {
    if (!confirm("Loading a template will overwrite your current document content. Do you want to proceed?")) {
      return
    }
    if (editorRef.current) {
      editorRef.current.innerHTML = TEMPLATES[key]
      handleContentChange()
      setHasUnsavedChanges(true)
    }
  }

  // Insert base64 images
  const handleImageInsert = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files
    if (!files || files.length === 0) return
    
    const file = files[0]
    const reader = new FileReader()
    reader.onload = (event) => {
      if (event.target?.result) {
        const linkUrl = prompt("Enter a link URL for this image (optional):", "")
        
        let imgHTML = `<img src="${event.target.result}" style="max-width: 100%; border-radius: 8px; box-shadow: 0 4px 6px -1px rgb(0 0 0 / 0.1); margin: 16px auto; display: block;" alt="Uploaded Image" />`
        
        if (linkUrl && linkUrl.trim() !== "") {
          imgHTML = `<a href="${linkUrl.trim()}" target="_blank" style="display: block; width: fit-content; margin: 16px auto;">${imgHTML}</a>`
        }
        
        restoreSelection()
        execFormat("insertHTML", imgHTML)
      }
    }
    reader.readAsDataURL(file)
    e.target.value = ""
  }

  // Insert Table dialog
  const insertTable = () => {
    saveSelection()
    const cols = parseInt(prompt("Enter number of columns:", "3") || "3")
    const rows = parseInt(prompt("Enter number of rows:", "3") || "3")
    restoreSelection()
    
    if (isNaN(cols) || isNaN(rows) || cols <= 0 || rows <= 0) return

    let tableHTML = `<table style="width: 100%; border-collapse: collapse; margin: 16px 0; font-size: 14px; text-align: left;">`
    for (let r = 0; r < rows; r++) {
      tableHTML += `<tr>`
      for (let c = 0; c < cols; c++) {
        const borderStyle = "border: 1px solid #e2e8f0; padding: 10px;"
        if (r === 0) {
          tableHTML += `<th style="${borderStyle} background-color: #f8fafc; font-weight: 600; color: #1f2937;">Header ${c+1}</th>`
        } else {
          tableHTML += `<td style="${borderStyle}">Cell Data</td>`
        }
      }
      tableHTML += `</tr>`
    }
    tableHTML += `</table><p><br></p>`
    execFormat("insertHTML", tableHTML)
  }

  // Add click handler to select image for resizing and link editing
  useEffect(() => {
    const handleEditorClick = (e: MouseEvent) => {
      const target = e.target as HTMLElement
      if (target && target.tagName === "IMG") {
        e.preventDefault()
        e.stopPropagation()
        setSelectedImg(target as HTMLImageElement)
      }
    }

    const editor = editorRef.current
    if (editor) {
      editor.addEventListener("click", handleEditorClick)
    }
    return () => {
      if (editor) {
        editor.removeEventListener("click", handleEditorClick)
      }
    }
  }, [editorRef.current])

  // Insert page break element
  const insertPageBreak = () => {
    const pageBreakHTML = `
      <div class="html2pdf__page-break" style="break-before: page; page-break-before: always; margin: 32px 0; border-top: 2px dashed #3b82f6; position: relative; height: 1px; width: 100%; pointer-events: none;" contenteditable="false">
        <span style="position: absolute; top: -10px; right: 16px; background-color: #ffffff; padding: 0 8px; font-size: 11px; font-weight: bold; color: #3b82f6; font-family: sans-serif; text-transform: uppercase; letter-spacing: 0.05em; border: 1px dashed #3b82f6; border-radius: 4px;">PDF Page Break</span>
      </div>
      <p><br></p>
    `
    execFormat("insertHTML", pageBreakHTML)
  }

  // Export to PDF action
  const handleExportPDF = async () => {
    if (!editorRef.current) return
    setIsExporting(true)
    
    try {
      // Temporarily add class for print styling
      const element = editorRef.current.cloneNode(true) as HTMLElement
      element.style.boxShadow = "none"
      element.style.border = "none"
      element.style.width = "100%"
      element.style.maxWidth = "none"
      element.style.padding = "20px"
      
      // Remove editing aids
      const pageBreaks = element.querySelectorAll(".html2pdf__page-break")
      pageBreaks.forEach((el) => {
        const htmlEl = el as HTMLElement
        htmlEl.style.borderTop = "none"
        htmlEl.style.margin = "0"
        const label = htmlEl.querySelector("span")
        if (label) label.remove()
      })

      await exportToPDF(element, {
        filename: `${docTitle.toLowerCase().replace(/\s+/g, "-")}.pdf`,
        margin: margin === "narrow" ? 10 : margin === "wide" ? 25 : 15
      })
      
      setHasUnsavedChanges(false)
    } catch (err) {
      alert("Failed to export PDF. Please try again.")
      console.error(err)
    } finally {
      setIsExporting(false)
    }
  }

  // Bulk PDF Generator action
  const handleBulkExport = async () => {
    if (!editorRef.current) return
    const titles = bulkTitlesText.split("\n").map(t => t.trim()).filter(Boolean)
    if (titles.length === 0) {
      alert("Please enter at least one title in the bulk title generator.")
      return
    }

    setIsBulkExporting(true)
    setBulkProgress({ current: 0, total: titles.length, title: "" })

    const originalTitle = docTitle

    try {
      for (let i = 0; i < titles.length; i++) {
        const currentTitle = titles[i]
        setBulkProgress({ current: i + 1, total: titles.length, title: currentTitle })
        
        // Update document tab title
        document.title = `${currentTitle} - Bulk Export`

        // Prepare cloned node for rendering
        const element = editorRef.current.cloneNode(true) as HTMLElement
        element.style.boxShadow = "none"
        element.style.border = "none"
        element.style.width = "100%"
        element.style.maxWidth = "none"
        element.style.padding = "20px"
        
        // Swap or prepend H1
        const h1 = element.querySelector("h1")
        if (h1) {
          h1.innerText = currentTitle
        } else {
          const newH1 = document.createElement("h1")
          newH1.style.fontFamily = selectedFont
          newH1.style.fontSize = "32px"
          newH1.style.color = "#1f2937"
          newH1.style.textAlign = "center"
          newH1.style.marginBottom = "24px"
          newH1.innerText = currentTitle
          element.insertBefore(newH1, element.firstChild)
        }

        // Clean editing elements
        const pageBreaks = element.querySelectorAll(".html2pdf__page-break")
        pageBreaks.forEach((el) => {
          const htmlEl = el as HTMLElement
          htmlEl.style.borderTop = "none"
          htmlEl.style.margin = "0"
          const label = htmlEl.querySelector("span")
          if (label) label.remove()
        })

        // Export PDF
        await exportToPDF(element, {
          filename: `${currentTitle}.pdf`,
          margin: margin === "narrow" ? 10 : margin === "wide" ? 25 : 15
        })

        // Delay to prevent browser blocking sequential downloads
        await new Promise(resolve => setTimeout(resolve, 800))
      }
    } catch (err) {
      alert("An error occurred during bulk generation.")
      console.error(err)
    } finally {
      document.title = `${originalTitle} - Workspace`
      setIsBulkExporting(false)
      setBulkProgress({ current: 0, total: 0, title: "" })
    }
  }

  // Print Layout / Save via Browser print dialog
  const handlePrint = () => {
    window.print()
  }

  // Manual Trigger to save/backup
  const forceSave = () => {
    if (editorRef.current) {
      localStorage.setItem("auradoc_editor_content", editorRef.current.innerHTML)
      localStorage.setItem("auradoc_editor_title", docTitle)
      localStorage.setItem("auradoc_editor_margin", margin)
      setHasUnsavedChanges(false)
    }
  }

  // Clear workspace editor
  const handleClear = () => {
    if (confirm("Are you sure you want to clear your current workspace? All unsaved data will be lost.")) {
      if (editorRef.current) {
        editorRef.current.innerHTML = TEMPLATES.blank
        handleContentChange()
      }
    }
  }

  return (
    <div className={`min-h-screen bg-slate-50 dark:bg-[#0c101a] text-slate-800 dark:text-slate-100 flex flex-col transition-colors duration-300 ${isFullscreen ? "fixed inset-0 z-50 w-screen h-screen" : ""}`}>
      {/* Top Floating Glassmorphic Workspace Header */}
      <header className="sticky top-0 z-40 bg-white/70 dark:bg-[#111726]/80 backdrop-blur-md border-b border-slate-200/50 dark:border-slate-800/50 px-6 py-4 flex flex-col md:flex-row md:items-center justify-between gap-4 transition-all">
        <div className="flex items-center gap-3">
          <div className="p-2.5 rounded-xl bg-gradient-to-tr from-blue-600 to-indigo-500 shadow-md shadow-blue-500/20 text-white">
            <FileText className="size-6 animate-pulse" />
          </div>
          <div className="flex flex-col">
            <input
              type="text"
              value={docTitle}
              onChange={(e) => handleTitleChange(e.target.value)}
              className="text-lg font-semibold bg-transparent border-b border-transparent hover:border-slate-300 dark:hover:border-slate-700 focus:border-blue-500 focus:outline-none transition-all w-64 md:w-80 px-1 py-0.5 rounded-md"
              title="Click to rename document"
              placeholder="Enter document title..."
            />
            <div className="flex items-center gap-2 mt-0.5 text-xs text-slate-500 dark:text-slate-400">
              <span className={`inline-block size-1.5 rounded-full ${hasUnsavedChanges ? "bg-amber-500" : "bg-emerald-500"}`}></span>
              <span>{hasUnsavedChanges ? "Unsaved changes" : "All changes saved locally"}</span>
              {hasUnsavedChanges && (
                <button onClick={forceSave} className="text-blue-500 hover:text-blue-600 dark:hover:text-blue-400 font-medium ml-1 flex items-center gap-0.5">
                  <RefreshCw className="size-2.5" /> Save Backup
                </button>
              )}
            </div>
          </div>
        </div>

        {/* Global Page Preferences & Exporters */}
        <div className="flex flex-wrap items-center gap-3">
          {/* Zoom controls */}
          <div className="flex items-center bg-slate-100 dark:bg-slate-800/80 rounded-lg p-1 border border-slate-200/30 dark:border-slate-700/30">
            <button
              onClick={() => setZoom(Math.max(50, zoom - 10))}
              className="px-2 py-1 text-xs font-semibold rounded hover:bg-white dark:hover:bg-slate-700 transition"
              title="Zoom Out"
            >
              -
            </button>
            <span className="px-2 text-xs font-medium min-w-10 text-center">{zoom}%</span>
            <button
              onClick={() => setZoom(Math.min(150, zoom + 10))}
              className="px-2 py-1 text-xs font-semibold rounded hover:bg-white dark:hover:bg-slate-700 transition"
              title="Zoom In"
            >
              +
            </button>
          </div>

          {/* Paste style options */}
          <div className="flex items-center gap-1.5 bg-slate-100 dark:bg-slate-800/80 rounded-lg p-1 border border-slate-200/30 dark:border-slate-700/30">
            <span className="text-xs font-medium text-slate-500 dark:text-slate-400 px-1.5">Paste Mode:</span>
            <button
              onClick={() => setPasteMode("format")}
              className={`px-2 py-1 text-xs font-medium rounded-md transition-all ${pasteMode === "format" ? "bg-blue-600 text-white shadow-sm" : "hover:bg-white dark:hover:bg-slate-700 text-slate-600 dark:text-slate-300"}`}
              title="Preserve PDF sizes, fonts, styles, layouts"
            >
              Format
            </button>
            <button
              onClick={() => setPasteMode("text")}
              className={`px-2 py-1 text-xs font-medium rounded-md transition-all ${pasteMode === "text" ? "bg-blue-600 text-white shadow-sm" : "hover:bg-white dark:hover:bg-slate-700 text-slate-600 dark:text-slate-300"}`}
              title="Paste plain text only"
            >
              Plain Text
            </button>
          </div>

          {/* Theme switcher */}
          <button
            onClick={() => setTheme(theme === "dark" ? "light" : "dark")}
            className="p-2 bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-600 dark:text-slate-300 rounded-lg border border-slate-200/50 dark:border-slate-700/50 transition"
            title="Toggle theme (Press 'd' when not typing)"
          >
            {!mounted ? (
              <div className="size-4" />
            ) : theme === "dark" ? (
              <Sun className="size-4" />
            ) : (
              <Moon className="size-4" />
            )}
          </button>

          {/* Print/Save to PDF */}
          <button
            onClick={handlePrint}
            className="flex items-center gap-1.5 px-3.5 py-2 bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 font-medium text-sm rounded-lg border border-slate-200/50 dark:border-slate-700/50 transition-all cursor-pointer"
            title="Print or Save via Browser (Best for crisp quality)"
          >
            <Printer className="size-4" />
            <span>Print / Save PDF</span>
          </button>

          {/* Direct HTML2PDF Export */}
          <button
            onClick={handleExportPDF}
            disabled={isExporting}
            className="flex items-center gap-1.5 px-4 py-2 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 disabled:from-slate-400 disabled:to-slate-500 text-white font-medium text-sm rounded-lg shadow-lg shadow-blue-500/20 transition-all cursor-pointer duration-200 scale-100 active:scale-95"
            title="Direct download PDF from editor"
          >
            {isExporting ? (
              <>
                <RefreshCw className="size-4 animate-spin" />
                <span>Exporting...</span>
              </>
            ) : (
              <>
                <FileDown className="size-4" />
                <span>Download PDF</span>
              </>
            )}
          </button>
        </div>
      </header>

      {/* Main Workspace Frame */}
      <div className="flex-1 flex flex-col lg:flex-row relative">
        {/* Editor Zone */}
        <main className="flex-1 overflow-auto p-4 md:p-8 flex justify-center bg-slate-100/50 dark:bg-[#0c101a]/70">
          <div className="w-full flex flex-col items-center gap-6">
            
            {/* Embedded Rich Formatting Toolbar */}
            <div className="w-full max-w-[850px] bg-white dark:bg-[#111726] border border-slate-200/60 dark:border-slate-800/80 rounded-2xl shadow-xl p-3 flex flex-wrap items-center gap-1.5 sticky top-20 z-30 transition-all">
              
              {/* Group 1: History */}
              <div className="flex items-center gap-0.5 border-r border-slate-200 dark:border-slate-800 pr-1.5">
                <button
                  onClick={() => execFormat("undo")}
                  className="p-1.5 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800/80 transition"
                  title="Undo (Ctrl+Z)"
                >
                  <Undo2 className="size-4" />
                </button>
                <button
                  onClick={() => execFormat("redo")}
                  className="p-1.5 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800/80 transition"
                  title="Redo (Ctrl+Y)"
                >
                  <Redo2 className="size-4" />
                </button>
              </div>

              {/* Group 2: Typography & Sizes */}
              <div className="flex items-center gap-1 border-r border-slate-200 dark:border-slate-800 pr-1.5">
                {/* Font Selector */}
                <div className="relative">
                  <select
                    value={selectedFont}
                    onChange={(e) => {
                      setSelectedFont(e.target.value)
                      applySelectionStyle("font-family", e.target.value)
                    }}
                    className="h-8 pl-2.5 pr-8 py-1 rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/40 text-xs font-medium focus:outline-none focus:ring-1 focus:ring-blue-500 appearance-none cursor-pointer"
                    title="Font Family"
                  >
                    {FONT_FAMILIES.map((font) => (
                      <option key={font.name} value={font.value} style={{ fontFamily: font.value }}>
                        {font.name}
                      </option>
                    ))}
                  </select>
                  <ChevronDown className="size-3 absolute right-2 top-2.5 pointer-events-none text-slate-400" />
                </div>

                {/* Size Selector */}
                <div className="relative">
                  <select
                    value={selectedSize}
                    onChange={(e) => {
                      setSelectedSize(e.target.value)
                      applySelectionStyle("font-size", e.target.value)
                    }}
                    className="h-8 pl-2.5 pr-8 py-1 rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/40 text-xs font-medium focus:outline-none focus:ring-1 focus:ring-blue-500 appearance-none cursor-pointer w-24"
                    title="Font Size"
                  >
                    {FONT_SIZES.map((size) => (
                      <option key={size.name} value={size.value}>
                        {size.name.split(" ")[0]}
                      </option>
                    ))}
                  </select>
                  <ChevronDown className="size-3 absolute right-2 top-2.5 pointer-events-none text-slate-400" />
                </div>
              </div>

              {/* Group 3: Core Style Controls */}
              <div className="flex items-center gap-0.5 border-r border-slate-200 dark:border-slate-800 pr-1.5">
                <button
                  onClick={() => execFormat("bold")}
                  className="p-1.5 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800/80 transition"
                  title="Bold"
                >
                  <Bold className="size-4 font-bold" />
                </button>
                <button
                  onClick={() => execFormat("italic")}
                  className="p-1.5 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800/80 transition"
                  title="Italic"
                >
                  <Italic className="size-4" />
                </button>
                <button
                  onClick={() => execFormat("underline")}
                  className="p-1.5 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800/80 transition"
                  title="Underline"
                >
                  <Underline className="size-4" />
                </button>
                <button
                  onClick={() => execFormat("strikeThrough")}
                  className="p-1.5 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800/80 transition"
                  title="StrikeThrough"
                >
                  <Strikethrough className="size-4" />
                </button>

                {/* Color pickers */}
                <div className="relative flex items-center">
                  <button
                    onClick={() => {
                      setShowColorPicker(!showColorPicker)
                      setShowHighlightPicker(false)
                    }}
                    className="p-1.5 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800/80 transition flex flex-col items-center justify-center gap-0.5"
                    title="Text Color"
                  >
                    <span className="text-xs font-bold leading-none">A</span>
                    <span className="h-1 w-4 rounded-full" style={{ backgroundColor: selectedColor }}></span>
                  </button>

                  {showColorPicker && (
                    <div className="absolute top-10 left-0 bg-white dark:bg-[#181f33] border border-slate-200 dark:border-slate-800 p-2.5 rounded-xl shadow-2xl z-50 flex flex-col gap-2 w-40">
                      <span className="text-[10px] uppercase font-bold tracking-wide text-slate-400">Text Colors</span>
                      <div className="grid grid-cols-3 gap-1.5">
                        {TEXT_COLORS.map((c) => (
                          <button
                            key={c.name}
                            onClick={() => {
                              setSelectedColor(c.value)
                              applySelectionStyle("color", c.value)
                              setShowColorPicker(false)
                            }}
                            className="size-6 rounded-md border border-slate-200 dark:border-slate-700 cursor-pointer"
                            style={{ backgroundColor: c.value }}
                            title={c.name}
                          />
                        ))}
                      </div>
                      <div className="border-t border-slate-100 dark:border-slate-800 pt-1.5 flex items-center gap-1">
                        <input
                          type="color"
                          value={selectedColor}
                          onChange={(e) => {
                            setSelectedColor(e.target.value)
                            applySelectionStyle("color", e.target.value)
                          }}
                          className="size-6 rounded border-0 p-0 cursor-pointer"
                          title="Custom Color"
                        />
                        <span className="text-xs text-slate-500 dark:text-slate-400">Custom</span>
                      </div>
                    </div>
                  )}
                </div>

                {/* Highlight/Background Color picker */}
                <div className="relative flex items-center">
                  <button
                    onClick={() => {
                      setShowHighlightPicker(!showHighlightPicker)
                      setShowColorPicker(false)
                    }}
                    className="p-1.5 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800/80 transition flex flex-col items-center justify-center gap-0.5"
                    title="Highlight Background"
                  >
                    <span className="text-xs font-bold leading-none bg-yellow-200 text-slate-800 rounded px-0.5">A</span>
                    <span className="h-1 w-4 rounded-full" style={{ backgroundColor: selectedHighlight }}></span>
                  </button>

                  {showHighlightPicker && (
                    <div className="absolute top-10 left-0 bg-white dark:bg-[#181f33] border border-slate-200 dark:border-slate-800 p-2.5 rounded-xl shadow-2xl z-50 flex flex-col gap-2 w-40">
                      <span className="text-[10px] uppercase font-bold tracking-wide text-slate-400">Highlight Colors</span>
                      <div className="grid grid-cols-3 gap-1.5">
                        {HIGHLIGHT_COLORS.map((c) => (
                          <button
                            key={c.name}
                            onClick={() => {
                              setSelectedHighlight(c.value)
                              applySelectionStyle("background-color", c.value)
                              setShowHighlightPicker(false)
                            }}
                            className="size-6 rounded-md border border-slate-200 dark:border-slate-700 cursor-pointer flex items-center justify-center bg-slate-50 text-[10px] text-slate-400 hover:bg-slate-100"
                            style={{ backgroundColor: c.value }}
                            title={c.name}
                          >
                            {c.value === "transparent" ? "✖" : ""}
                          </button>
                        ))}
                      </div>
                      <div className="border-t border-slate-100 dark:border-slate-800 pt-1.5 flex items-center gap-1">
                        <input
                          type="color"
                          value={selectedHighlight === "transparent" ? "#ffffff" : selectedHighlight}
                          onChange={(e) => {
                            setSelectedHighlight(e.target.value)
                            applySelectionStyle("background-color", e.target.value)
                          }}
                          className="size-6 rounded border-0 p-0 cursor-pointer"
                          title="Custom Highlight"
                        />
                        <span className="text-xs text-slate-500 dark:text-slate-400">Custom</span>
                      </div>
                    </div>
                  )}
                </div>
              </div>

              {/* Group 4: Alignments */}
              <div className="flex items-center gap-0.5 border-r border-slate-200 dark:border-slate-800 pr-1.5">
                <button
                  onClick={() => execFormat("justifyLeft")}
                  className="p-1.5 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800/80 transition"
                  title="Align Left"
                >
                  <AlignLeft className="size-4" />
                </button>
                <button
                  onClick={() => execFormat("justifyCenter")}
                  className="p-1.5 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800/80 transition"
                  title="Align Center"
                >
                  <AlignCenter className="size-4" />
                </button>
                <button
                  onClick={() => execFormat("justifyRight")}
                  className="p-1.5 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800/80 transition"
                  title="Align Right"
                >
                  <AlignRight className="size-4" />
                </button>
                <button
                  onClick={() => execFormat("justifyFull")}
                  className="p-1.5 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800/80 transition"
                  title="Justify"
                >
                  <AlignJustify className="size-4" />
                </button>
              </div>

              {/* Group 5: Lists */}
              <div className="flex items-center gap-0.5 border-r border-slate-200 dark:border-slate-800 pr-1.5">
                <button
                  onClick={() => execFormat("insertUnorderedList")}
                  className="p-1.5 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800/80 transition"
                  title="Unordered List"
                >
                  <List className="size-4" />
                </button>
                <button
                  onClick={() => execFormat("insertOrderedList")}
                  className="p-1.5 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800/80 transition"
                  title="Ordered List"
                >
                  <ListOrdered className="size-4" />
                </button>
              </div>

              {/* Group 6: Inserts */}
              <div className="flex items-center gap-0.5 border-r border-slate-200 dark:border-slate-800 pr-1.5">
                {/* Hidden File Input */}
                <input
                  type="file"
                  ref={fileInputRef}
                  accept="image/*"
                  onChange={handleImageInsert}
                  className="hidden"
                />

                {/* Image upload button */}
                <button
                  onClick={() => {
                    saveSelection()
                    fileInputRef.current?.click()
                  }}
                  className="p-1.5 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800/80 transition cursor-pointer"
                  title="Insert Local Image"
                >
                  <Image className="size-4" />
                </button>
                
                {/* Link button */}
                <button
                  onClick={() => {
                    saveSelection()
                    const url = prompt("Enter URL:", "https://")
                    restoreSelection()
                    if (url) execFormat("createLink", url)
                  }}
                  className="p-1.5 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800/80 transition"
                  title="Insert Hyperlink"
                >
                  <Link className="size-4" />
                </button>

                {/* Table button */}
                <button
                  onClick={insertTable}
                  className="p-1.5 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800/80 transition"
                  title="Insert Table Grid"
                >
                  <Table className="size-4" />
                </button>
              </div>

              {/* Group 7: Margin & Structural Breaks */}
              <div className="flex items-center gap-1.5">
                <button
                  onClick={insertPageBreak}
                  className="flex items-center gap-1 px-2.5 h-8 text-[11px] font-semibold text-blue-600 dark:text-blue-400 bg-blue-50 dark:bg-blue-950/40 hover:bg-blue-100 dark:hover:bg-blue-900/60 rounded-lg transition"
                  title="Insert PDF Page Splitter Rule"
                >
                  <Plus className="size-3" />
                  <span>Page Break</span>
                </button>

                <button
                  onClick={() => execFormat("removeFormat")}
                  className="p-1.5 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800/80 text-rose-500 transition"
                  title="Clear All Styling / Formatting"
                >
                  <Scissors className="size-4" />
                </button>

                <button
                  onClick={handleClear}
                  className="p-1.5 rounded-lg hover:bg-rose-50 dark:hover:bg-rose-950/20 text-rose-600 dark:text-rose-400 transition"
                  title="Clear All Document"
                >
                  <Trash2 className="size-4" />
                </button>
              </div>

            </div>

            {/* Document sheet representation (Simulates physical paper sheet) */}
            <div 
              className="w-full flex justify-center py-4 relative"
              style={{ transform: `scale(${zoom / 100})`, transformOrigin: "top center", transition: "transform 0.15s ease-out" }}
            >
              <div
                ref={editorRef}
                contentEditable
                suppressContentEditableWarning
                onInput={handleContentChange}
                onPaste={handlePaste}
                className={`max-w-[850px] w-full min-h-[1100px] shadow-2xl bg-white border border-slate-200 rounded-lg text-slate-800 focus:outline-none dark:text-neutral-900 prose prose-slate max-w-none transition-all outline-none selection:bg-blue-100 ${MARGINS[margin]}`}
                style={{
                  fontFamily: selectedFont,
                  fontSize: selectedSize,
                  lineHeight: "1.6"
                }}
              />

              {/* Render Resizer Overlay */}
              {imgRect && selectedImg && (
                <div
                  className="resizable-overlay-container"
                  style={{
                    position: "absolute",
                    top: imgRect.top,
                    left: imgRect.left,
                    width: imgRect.width,
                    height: imgRect.height,
                    border: "2px solid #2563eb",
                    pointerEvents: "none",
                    zIndex: 20,
                  }}
                >
                  {/* Overlay Toolbar */}
                  <div
                    style={{
                      position: "absolute",
                      top: -38,
                      left: "50%",
                      transform: "translateX(-50%)",
                      display: "flex",
                      alignItems: "center",
                      gap: 6,
                      backgroundColor: "#1e293b",
                      padding: "4px 8px",
                      borderRadius: 8,
                      boxShadow: "0 10px 15px -3px rgb(0 0 0 / 0.3)",
                      pointerEvents: "auto",
                      zIndex: 21,
                    }}
                  >
                    <button
                      onClick={() => {
                        let parentAnchor = selectedImg.closest("a")
                        const currentLink = parentAnchor ? parentAnchor.getAttribute("href") || "" : ""
                        const newLink = prompt("Enter or edit link URL for this image:", currentLink)
                        if (newLink === null) return
                        
                        if (newLink.trim() === "") {
                          if (parentAnchor) {
                            const parent = parentAnchor.parentNode
                            if (parent) {
                              parent.insertBefore(selectedImg, parentAnchor)
                              parent.removeChild(parentAnchor)
                            }
                          }
                        } else {
                          if (parentAnchor) {
                            parentAnchor.setAttribute("href", newLink.trim())
                          } else {
                            const anchor = document.createElement("a")
                            anchor.setAttribute("href", newLink.trim())
                            anchor.setAttribute("target", "_blank")
                            anchor.style.display = "block"
                            anchor.style.width = "fit-content"
                            anchor.style.margin = "16px auto"
                            
                            const parent = selectedImg.parentNode
                            if (parent) {
                              parent.insertBefore(anchor, selectedImg)
                              anchor.appendChild(selectedImg)
                            }
                          }
                        }
                        updateImgRect()
                        handleContentChange()
                      }}
                      style={{
                        color: "white",
                        fontSize: 11,
                        fontWeight: 600,
                        background: "transparent",
                        border: "none",
                        cursor: "pointer",
                        display: "flex",
                        alignItems: "center",
                        gap: 4,
                      }}
                    >
                      <Link className="size-3" /> Link
                    </button>
                    <span style={{ color: "#475569" }}>|</span>
                    <button
                      onClick={() => {
                        if (confirm("Remove this image?")) {
                          let parentAnchor = selectedImg.closest("a")
                          if (parentAnchor) {
                            parentAnchor.remove()
                          } else {
                            selectedImg.remove()
                          }
                          setSelectedImg(null)
                          handleContentChange()
                        }
                      }}
                      style={{
                        color: "#f87171",
                        fontSize: 11,
                        fontWeight: 600,
                        background: "transparent",
                        border: "none",
                        cursor: "pointer",
                        display: "flex",
                        alignItems: "center",
                        gap: 4,
                      }}
                    >
                      <Trash2 className="size-3" /> Delete
                    </button>
                    <span style={{ color: "#475569" }}>|</span>
                    <button
                      onClick={() => setSelectedImg(null)}
                      style={{
                        color: "#94a3b8",
                        fontSize: 11,
                        fontWeight: 600,
                        background: "transparent",
                        border: "none",
                        cursor: "pointer",
                      }}
                    >
                      Done
                    </button>
                  </div>

                  {/* Corner resizing handle - Bottom Right */}
                  <div
                    style={{
                      position: "absolute",
                      bottom: -6,
                      right: -6,
                      width: 12,
                      height: 12,
                      backgroundColor: "#2563eb",
                      border: "2px solid white",
                      borderRadius: "50%",
                      cursor: "se-resize",
                      pointerEvents: "auto",
                      boxShadow: "0 2px 4px rgb(0 0 0 / 0.2)",
                    }}
                    onMouseDown={(e) => {
                      e.preventDefault()
                      e.stopPropagation()
                      setActiveResize({
                        img: selectedImg,
                        startX: e.clientX,
                        startY: e.clientY,
                        startWidth: imgRect.width,
                        startHeight: imgRect.height,
                      })
                    }}
                  />
                </div>
              )}
            </div>
            
          </div>
        </main>

        {/* Sidebar Panel: Margin & Quick Preferences */}
        <aside className="w-full lg:w-80 bg-white dark:bg-[#111726] border-t lg:border-t-0 lg:border-l border-slate-200 dark:border-slate-800 p-6 flex flex-col gap-6 select-none">
          <div>
            <h3 className="text-sm font-bold text-slate-400 uppercase tracking-wider mb-3">Margins & Layout</h3>
            <div className="grid grid-cols-3 gap-2">
              {(["narrow", "normal", "wide"] as const).map((m) => (
                <button
                  key={m}
                  onClick={() => {
                    setMargin(m)
                    localStorage.setItem("auradoc_editor_margin", m)
                  }}
                  className={`py-2 text-xs font-semibold rounded-lg border text-center capitalize transition-all cursor-pointer ${margin === m ? "bg-blue-600 text-white border-blue-600 shadow-md shadow-blue-500/10" : "bg-slate-50 dark:bg-slate-800/40 hover:bg-slate-100 dark:hover:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300"}`}
                >
                  {m}
                </button>
              ))}
            </div>
            <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-2">
              {margin === "narrow" ? "0.5 inch (13mm) padding. Best for charts/tables." : margin === "wide" ? "1.5 inch (38mm) padding. Elegant, spacious look." : "1.0 inch (25mm) standard document margins."}
            </p>
          </div>

          <div>
            <h3 className="text-sm font-bold text-slate-400 uppercase tracking-wider mb-3">Quick Document Templates</h3>
            <div className="flex flex-col gap-2">
              <button
                onClick={() => loadTemplate("blank")}
                className="w-full py-2.5 px-4 text-left text-xs font-semibold bg-slate-50 hover:bg-slate-100 dark:bg-slate-800/40 dark:hover:bg-slate-850 border border-slate-200 dark:border-slate-700/80 rounded-xl transition flex items-center justify-between"
              >
                <span>📄 Blank Document</span>
                <span className="text-[10px] text-slate-400">Fresh template</span>
              </button>
              <button
                onClick={() => loadTemplate("resume")}
                className="w-full py-2.5 px-4 text-left text-xs font-semibold bg-slate-50 hover:bg-slate-100 dark:bg-slate-800/40 dark:hover:bg-slate-850 border border-slate-200 dark:border-slate-700/80 rounded-xl transition flex items-center justify-between"
              >
                <span>💼 Professional Resume</span>
                <span className="text-[10px] text-blue-500">Popular</span>
              </button>
              <button
                onClick={() => loadTemplate("letter")}
                className="w-full py-2.5 px-4 text-left text-xs font-semibold bg-slate-50 hover:bg-slate-100 dark:bg-slate-800/40 dark:hover:bg-slate-850 border border-slate-200 dark:border-slate-700/80 rounded-xl transition flex items-center justify-between"
              >
                <span>✉️ Business Letter</span>
                <span className="text-[10px] text-slate-400">Formal Layout</span>
              </button>
            </div>
          </div>

          {/* Bulk Title PDF Generator */}
          <div className="border-t border-slate-150 dark:border-slate-800 pt-6">
            <h3 className="text-sm font-bold text-slate-400 uppercase tracking-wider mb-2">Bulk PDF Generator</h3>
            <p className="text-[11px] text-slate-500 dark:text-slate-400 mb-2 leading-relaxed">
              Enter multiple titles below (one per line) to download a separate PDF for each, keeping this document body text.
            </p>
            <textarea
              value={bulkTitlesText}
              onChange={(e) => setBulkTitlesText(e.target.value)}
              placeholder="e.g.&#10;Resume Draft 1&#10;Resume Draft 2&#10;Final Version"
              rows={4}
              className="w-full text-xs p-2.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/40 focus:outline-none focus:ring-1 focus:ring-blue-500 font-mono"
            />
            <button
              onClick={handleBulkExport}
              disabled={isBulkExporting}
              className="w-full mt-2 py-2 px-3 bg-gradient-to-r from-indigo-600 to-blue-600 hover:from-indigo-700 hover:to-blue-700 disabled:from-slate-400 disabled:to-slate-500 text-white font-semibold text-xs rounded-lg shadow transition flex items-center justify-center gap-1.5 cursor-pointer"
            >
              {isBulkExporting ? (
                <>
                  <RefreshCw className="size-3 animate-spin" />
                  <span>Bulk Downloading ({bulkProgress.current}/{bulkProgress.total})</span>
                </>
              ) : (
                <>
                  <FileDown className="size-3.5" />
                  <span>Bulk Export PDFs</span>
                </>
              )}
            </button>
            
            {/* Bulk exporting progress overlay details */}
            {isBulkExporting && (
              <div className="mt-2.5 p-2.5 rounded-lg bg-blue-50/50 dark:bg-blue-950/20 border border-blue-200/50 dark:border-blue-900/50 text-[10px] text-blue-700 dark:text-blue-400 leading-relaxed font-medium">
                Generating: <strong className="underline">{bulkProgress.title}</strong>
              </div>
            )}
          </div>

          {/* Stats widget */}
          <div className="border-t border-slate-150 dark:border-slate-800 pt-6 mt-auto">
            <h3 className="text-sm font-bold text-slate-400 uppercase tracking-wider mb-3">Workspace Metrics</h3>
            <div className="grid grid-cols-2 gap-4 bg-slate-50 dark:bg-slate-800/20 p-4 rounded-xl border border-slate-200/50 dark:border-slate-800/50">
              <div className="flex flex-col">
                <span className="text-[10px] text-slate-400 uppercase font-medium">Word Count</span>
                <span className="text-lg font-bold text-blue-600 dark:text-blue-400">{wordCount}</span>
              </div>
              <div className="flex flex-col">
                <span className="text-[10px] text-slate-400 uppercase font-medium">Characters</span>
                <span className="text-lg font-bold text-slate-700 dark:text-slate-200">{charCount}</span>
              </div>
              <div className="flex flex-col col-span-2 border-t border-slate-200/50 dark:border-slate-800/50 pt-2 mt-1">
                <span className="text-[10px] text-slate-400 uppercase font-medium">Estimated Reading Time</span>
                <span className="text-sm font-semibold text-slate-600 dark:text-slate-300">{readTime} min</span>
              </div>
            </div>
          </div>

          <div className="bg-gradient-to-tr from-blue-600/5 to-indigo-600/5 border border-blue-500/10 p-4 rounded-xl">
            <h4 className="text-xs font-bold text-blue-600 dark:text-blue-400 flex items-center gap-1 mb-1">
              <Sparkles className="size-3.5" /> Pasting from PDFs
            </h4>
            <p className="text-[11px] text-slate-600 dark:text-slate-400 leading-relaxed">
              Copy styled segments from any PDF file and paste here. With <strong>Format Mode</strong> enabled, sizes, fonts, styles, lists, and alignments will be preserved.
            </p>
          </div>
        </aside>
      </div>
    </div>
  )
}
