import React from 'react'
import {createRoot} from 'react-dom/client'
import '@fontsource-variable/manrope'
import '@fontsource-variable/onest'
import '@fontsource-variable/cormorant-garamond'
import '@fontsource-variable/cormorant-garamond/wght-italic.css'
import './styles.css'

const pages = import.meta.glob(['./*.jsx','!./main.jsx'])
const route = location.pathname.split('/')[1]
const page = ['sloy','forma','kromka','reis'].includes(route) ? route[0].toUpperCase()+route.slice(1) : 'App'
pages['./'+page+'.jsx']().then(({default:Page})=>{
  createRoot(document.getElementById('root')).render(<Page/>)
  if(location.hash) requestAnimationFrame(()=> requestAnimationFrame(()=>{
    document.getElementById(location.hash.slice(1))?.scrollIntoView({behavior:'instant'})
  }))
})
