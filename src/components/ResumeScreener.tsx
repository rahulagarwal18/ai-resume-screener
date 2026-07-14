"use client"
import React, { useState, useCallback } from 'react'
import { useDropzone } from 'react-dropzone'
import { motion, AnimatePresence } from 'framer-motion'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Progress } from '@/components/ui/progress'
import { Badge } from '@/components/ui/badge'
import { ScrollArea } from '@/components/ui/scroll-area'
import { UploadCloud, FileText, CheckCircle, XCircle, Loader2, Trash2, Briefcase, Sparkles, Award } from 'lucide-react'
import { extractTextFromPDF } from '@/lib/pdf-parser'

export default function ResumeScreener() {
  const [role, setRole] = useState('')
  const [topN, setTopN] = useState<number | string>(5)
  const [files, setFiles] = useState<File[]>([])
  const [isProcessing, setIsProcessing] = useState(false)
  const [progress, setProgress] = useState(0)
  const [progressText, setProgressText] = useState('')
  const [results, setResults] = useState<any>(null)
  
  const onDrop = useCallback((acceptedFiles: File[]) => {
    setFiles(prev => [...prev, ...acceptedFiles])
  }, [])
  const { getRootProps, getInputProps, isDragActive } = useDropzone({ onDrop, accept: { 'application/pdf': ['.pdf'] } })

  const removeFile = (index: number) => {
    setFiles(files.filter((_, i) => i !== index))
  }
  
  const handleAnalyze = async () => {
    if (!role) {
      alert("Please enter a job role")
      return
    }
    if (files.length === 0) {
      alert("Please upload at least one resume")
      return
    }
    
    setIsProcessing(true)
    setResults(null)
    try {
      const parsedResumes = []
      for (let i = 0; i < files.length; i++) {
        setProgress(Math.round(((i) / files.length) * 50))
        setProgressText(`Parsing PDF ${i + 1} of ${files.length}...`)
        const text = await extractTextFromPDF(files[i])
        parsedResumes.push({ filename: files[i].name, text })
      }
      
      setProgress(75)
      setProgressText('Analyzing candidates with AI...')
      
      const parsedTopN = typeof topN === 'number' ? topN : parseInt(topN) || 5;
      
      const response = await fetch('/api/analyze', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ role, topN: parsedTopN, resumes: parsedResumes })
      })
      
      if (!response.ok) {
        throw new Error("Failed to analyze resumes")
      }
      
      const data = await response.json()
      setResults(data)
      setProgress(100)
      setProgressText('Analysis complete!')
    } catch (error) {
      console.error(error)
      alert("An error occurred during processing.")
    } finally {
      setTimeout(() => setIsProcessing(false), 1000)
    }
  }

  return (
    <div className="max-w-7xl mx-auto space-y-6 md:space-y-10 relative">
      
      {/* Background Decorative Blobs */}
      <div className="absolute top-0 -left-4 w-40 md:w-72 h-40 md:h-72 bg-purple-300 rounded-full mix-blend-multiply filter blur-2xl opacity-30 animate-blob pointer-events-none dark:bg-purple-900"></div>
      <div className="absolute top-0 -right-4 w-40 md:w-72 h-40 md:h-72 bg-indigo-300 rounded-full mix-blend-multiply filter blur-2xl opacity-30 animate-blob animation-delay-2000 pointer-events-none dark:bg-indigo-900"></div>
      <div className="absolute -bottom-8 left-20 w-40 md:w-72 h-40 md:h-72 bg-blue-300 rounded-full mix-blend-multiply filter blur-2xl opacity-30 animate-blob animation-delay-4000 pointer-events-none dark:bg-blue-900"></div>

      {/* Header */}
      <div className="text-center space-y-2 pt-2 md:pt-4 relative z-10">
        <motion.div 
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-blue-50 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400 text-sm font-medium mb-4 border border-blue-100 dark:border-blue-800"
        >
          <Sparkles className="w-4 h-4" />
          AI-Powered Screening
        </motion.div>
        <h1 className="text-4xl md:text-5xl lg:text-6xl font-extrabold tracking-tight bg-gradient-to-r from-blue-600 via-indigo-500 to-purple-600 text-transparent bg-clip-text pb-2 drop-shadow-sm leading-tight">
          AI Resume Screener
        </h1>
        <p className="text-base md:text-lg text-slate-600 dark:text-slate-400 max-w-2xl mx-auto font-medium px-4">
          Upload resumes, specify the role, and let AI instantly find the perfect candidates for you.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 md:gap-8 relative z-10">
        {/* Configuration Panel */}
        <Card className="col-span-1 order-2 lg:order-1 shadow-2xl border border-white/40 dark:border-slate-800 bg-white/70 dark:bg-slate-900/70 backdrop-blur-xl rounded-3xl overflow-hidden">
          <div className="h-1 w-full bg-gradient-to-r from-blue-500 to-indigo-500"></div>
          <CardHeader className="pb-4">
            <CardTitle className="flex items-center gap-2 text-2xl">
              <Briefcase className="w-6 h-6 text-indigo-500" />
              Role Setup
            </CardTitle>
            <CardDescription className="text-slate-500">Define the ideal candidate profile</CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="space-y-3">
              <Label htmlFor="role" className="text-slate-700 dark:text-slate-300 font-semibold">Job Role</Label>
              <Input 
                id="role" 
                placeholder="e.g. Senior Frontend Engineer..." 
                value={role}
                onChange={(e) => setRole(e.target.value)}
                className="bg-white/50 dark:bg-slate-800/50 border-slate-200 dark:border-slate-700 focus-visible:ring-indigo-500 rounded-xl h-12"
              />
            </div>
            <div className="space-y-3">
              <Label htmlFor="topN" className="text-slate-700 dark:text-slate-300 font-semibold">Top Candidates to Select</Label>
              <div className="flex items-center gap-4">
                <Input 
                  id="topN" 
                  type="number" 
                  min={1} 
                  max={Math.max(files.length, 1)}
                  value={topN}
                  onChange={(e) => setTopN(e.target.value === '' ? '' : parseInt(e.target.value))}
                  className="bg-white/50 dark:bg-slate-800/50 border-slate-200 dark:border-slate-700 focus-visible:ring-indigo-500 rounded-xl h-12 w-24 text-center text-lg font-semibold"
                />
                <span className="text-sm font-medium text-slate-500">out of {files.length} total</span>
              </div>
            </div>
            
            <Button 
              className="w-full h-14 text-lg font-semibold rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white shadow-lg hover:shadow-indigo-500/25 transition-all duration-300 transform hover:-translate-y-1" 
              onClick={handleAnalyze}
              disabled={isProcessing || files.length === 0}
            >
              {isProcessing ? (
                <>
                  <Loader2 className="w-5 h-5 mr-3 animate-spin" />
                  Screening...
                </>
              ) : (
                'Analyze Resumes'
              )}
            </Button>
            
            <AnimatePresence>
              {isProcessing && (
                <motion.div 
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: 'auto' }}
                  exit={{ opacity: 0, height: 0 }}
                  className="space-y-3 pt-4 overflow-hidden"
                >
                  <Progress value={progress} className="h-3 rounded-full bg-indigo-100 dark:bg-indigo-950" />
                  <p className="text-sm font-medium text-center text-indigo-600 dark:text-indigo-400 animate-pulse">{progressText}</p>
                </motion.div>
              )}
            </AnimatePresence>
          </CardContent>
        </Card>

        {/* Upload Panel */}
        <Card className="col-span-1 lg:col-span-2 order-1 lg:order-2 shadow-2xl border border-white/40 dark:border-slate-800 bg-white/70 dark:bg-slate-900/70 backdrop-blur-xl rounded-3xl overflow-hidden flex flex-col">
          <CardHeader className="pb-4">
            <CardTitle className="flex items-center gap-2 text-2xl">
              <UploadCloud className="w-6 h-6 text-blue-500" />
              Upload Resumes
            </CardTitle>
            <CardDescription className="text-slate-500">Bulk upload up to 50 PDF files</CardDescription>
          </CardHeader>
          <CardContent className="flex-1 flex flex-col">
            <div 
              {...getRootProps()} 
              className={`border-2 border-dashed rounded-2xl p-6 md:p-10 flex flex-col items-center justify-center text-center cursor-pointer transition-all duration-300 ease-out group flex-1 min-h-[200px] md:min-h-[250px]
                ${isDragActive ? 'border-indigo-500 bg-indigo-50/80 dark:bg-indigo-900/20 scale-[0.98]' : 'border-slate-300 dark:border-slate-700 hover:border-indigo-400 hover:bg-slate-50/80 dark:hover:bg-slate-800/50 hover:shadow-[0_0_30px_rgba(99,102,241,0.1)]'}`}
            >
              <input {...getInputProps()} />
              <div className={`p-3 md:p-4 rounded-full bg-white dark:bg-slate-800 shadow-sm mb-3 md:mb-4 transition-transform duration-300 group-hover:scale-110 group-hover:shadow-md ${isDragActive ? 'scale-110 shadow-md' : ''}`}>
                <UploadCloud className={`w-8 h-8 md:w-10 md:h-10 ${isDragActive ? 'text-indigo-600' : 'text-indigo-400'}`} />
              </div>
              <p className="text-base md:text-lg text-slate-700 dark:text-slate-200 font-semibold mb-1">
                Drag & drop PDFs here
              </p>
              <p className="text-xs md:text-sm text-slate-500">
                or <span className="text-indigo-500 font-medium hover:underline">browse files</span>
              </p>
            </div>

            <AnimatePresence>
              {files.length > 0 && (
                <motion.div 
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: 'auto' }}
                  className="mt-6"
                >
                  <div className="flex items-center justify-between mb-3">
                    <Label className="font-semibold text-slate-700 dark:text-slate-300">
                      Selected Files <Badge variant="secondary" className="ml-2 bg-indigo-100 text-indigo-700 dark:bg-indigo-900 dark:text-indigo-300">{files.length}</Badge>
                    </Label>
                    <Button variant="ghost" size="sm" onClick={() => setFiles([])} className="text-xs text-slate-500 hover:text-red-500 h-8">
                      Clear all
                    </Button>
                  </div>
                  <ScrollArea className="h-[180px] w-full rounded-xl border border-slate-200 dark:border-slate-800 p-2 bg-white/30 dark:bg-slate-950/30">
                    <div className="space-y-2 p-1">
                      <AnimatePresence>
                        {files.map((file, index) => (
                          <motion.div 
                            key={`${file.name}-${index}`}
                            initial={{ opacity: 0, scale: 0.95 }}
                            animate={{ opacity: 1, scale: 1 }}
                            exit={{ opacity: 0, scale: 0.95, transition: { duration: 0.15 } }}
                            className="flex items-center justify-between bg-white dark:bg-slate-800 p-3 rounded-lg border border-slate-100 dark:border-slate-700 shadow-sm hover:shadow-md transition-shadow"
                          >
                            <div className="flex items-center gap-3 overflow-hidden">
                              <div className="p-2 bg-blue-50 dark:bg-blue-900/30 rounded-md">
                                <FileText className="w-5 h-5 text-blue-500" />
                              </div>
                              <div className="flex flex-col overflow-hidden">
                                <span className="text-sm truncate font-semibold text-slate-700 dark:text-slate-200">{file.name}</span>
                                <span className="text-xs text-slate-400 font-medium">{(file.size / 1024 / 1024).toFixed(2)} MB</span>
                              </div>
                            </div>
                            <Button variant="ghost" size="icon" className="h-8 w-8 rounded-full text-slate-400 hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20" onClick={(e) => { e.stopPropagation(); removeFile(index); }}>
                              <Trash2 className="w-4 h-4" />
                            </Button>
                          </motion.div>
                        ))}
                      </AnimatePresence>
                    </div>
                  </ScrollArea>
                </motion.div>
              )}
            </AnimatePresence>
          </CardContent>
        </Card>
      </div>

      {/* Results Section */}
      <AnimatePresence>
        {results && (
          <motion.div 
            initial={{ opacity: 0, y: 40 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ type: "spring", bounce: 0.4 }}
            className="pt-12 relative z-10"
          >
            <div className="text-center mb-10">
              <Badge variant="outline" className="px-4 py-1 mb-4 text-sm font-semibold border-indigo-200 text-indigo-700 bg-indigo-50 dark:border-indigo-800 dark:text-indigo-300 dark:bg-indigo-900/30 uppercase tracking-widest rounded-full">
                Results Generated
              </Badge>
              <h2 className="text-4xl font-extrabold tracking-tight text-slate-900 dark:text-white">AI Assessment</h2>
              <p className="text-lg text-slate-500 mt-2 font-medium">For the <span className="text-indigo-600 dark:text-indigo-400 font-bold">{role}</span> position.</p>
            </div>
            
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 items-start">
              {/* Top Candidates */}
              <div className="space-y-6">
                <div className="flex items-center gap-3 bg-gradient-to-r from-emerald-500 to-teal-500 text-white p-4 rounded-2xl shadow-md">
                  <Award className="w-8 h-8" />
                  <h3 className="text-2xl font-bold">Top Candidates</h3>
                  <Badge variant="secondary" className="ml-auto bg-white/20 text-white hover:bg-white/30 text-lg px-3">{results.topCandidates?.length}</Badge>
                </div>
                
                <div className="space-y-4">
                  {results.topCandidates?.map((candidate: any, idx: number) => (
                    <motion.div
                      key={idx}
                      initial={{ opacity: 0, x: -20 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: idx * 0.1 }}
                    >
                      <Card className="border-0 bg-gradient-to-br from-white to-emerald-50/50 dark:from-slate-900 dark:to-emerald-950/20 shadow-xl hover:shadow-2xl transition-all duration-300 rounded-2xl overflow-hidden group">
                        <div className="h-1.5 w-full bg-gradient-to-r from-emerald-400 to-teal-500 group-hover:h-2 transition-all"></div>
                        <CardHeader className="pb-3 px-6 pt-5">
                          <div className="flex justify-between items-start gap-4">
                            <div>
                              <CardTitle className="text-xl font-bold text-slate-800 dark:text-slate-100">{candidate.name}</CardTitle>
                              <CardDescription className="text-sm font-mono mt-1 text-emerald-600 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-900/30 inline-block px-2 py-0.5 rounded-md">{candidate.filename}</CardDescription>
                            </div>
                            <div className="flex flex-col items-center justify-center bg-emerald-100 dark:bg-emerald-900 text-emerald-700 dark:text-emerald-300 w-12 h-12 rounded-full font-black text-xl shadow-inner border border-emerald-200 dark:border-emerald-800">
                              #{idx + 1}
                            </div>
                          </div>
                        </CardHeader>
                        <CardContent className="px-6 pb-6">
                          <p className="text-slate-600 dark:text-slate-300 leading-relaxed font-medium">
                            {candidate.reason}
                          </p>
                        </CardContent>
                      </Card>
                    </motion.div>
                  ))}
                </div>
              </div>

              {/* Rejected Candidates */}
              <div className="space-y-6">
                <div className="flex items-center gap-3 bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 p-4 rounded-2xl border border-slate-200 dark:border-slate-700 shadow-sm">
                  <XCircle className="w-7 h-7 text-slate-400" />
                  <h3 className="text-2xl font-bold">Other Candidates</h3>
                  <Badge variant="secondary" className="ml-auto bg-slate-200 dark:bg-slate-700 text-slate-700 dark:text-slate-300 text-lg px-3">{results.rejectedCandidates?.length || 0}</Badge>
                </div>
                
                <ScrollArea className="h-[800px] pr-4">
                  <div className="space-y-4">
                    {results.rejectedCandidates?.map((candidate: any, idx: number) => (
                      <motion.div
                        key={idx}
                        initial={{ opacity: 0, scale: 0.95 }}
                        animate={{ opacity: 1, scale: 1 }}
                        transition={{ delay: idx * 0.05 }}
                      >
                        <Card className="border border-slate-200 dark:border-slate-800 shadow-sm opacity-75 hover:opacity-100 transition-opacity rounded-xl bg-white/50 dark:bg-slate-900/50 backdrop-blur-sm">
                          <CardHeader className="pb-2 px-5 pt-4">
                            <CardTitle className="text-base text-slate-700 dark:text-slate-300">{candidate.name}</CardTitle>
                            <CardDescription className="text-xs font-mono">{candidate.filename}</CardDescription>
                          </CardHeader>
                          <CardContent className="px-5 pb-4">
                            <p className="text-sm text-slate-500 dark:text-slate-400 leading-relaxed">
                              {candidate.reason}
                            </p>
                          </CardContent>
                        </Card>
                      </motion.div>
                    ))}
                  </div>
                </ScrollArea>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}
