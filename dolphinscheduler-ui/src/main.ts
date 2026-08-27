/*
 * Licensed to the Apache Software Foundation (ASF) under one or more
 * contributor license agreements.  See the NOTICE file distributed with
 * this work for additional information regarding copyright ownership.
 * The ASF licenses this file to You under the Apache License, Version 2.0
 * (the "License"); you may not use this file except in compliance with
 * the License.  You may obtain a copy of the License at
 *
 *    http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */

import { createApp } from 'vue'
import App from './App'
import router from './router'
import { createPinia } from 'pinia'
import piniaPluginPersistedstate from 'pinia-plugin-persistedstate'
import i18n, { setLanguage } from '@/locales'
import { useLocalesStore } from '@/store/locales/locales'
import './assets/styles/default.scss'
import trim from './utils/trim'

const app = createApp(App)
const pinia = createPinia()

pinia.use(piniaPluginPersistedstate)

app.config.globalProperties.trim = trim

app.use(router)
app.use(pinia)
app.use(i18n)

// Let the static boot shell in index.html actually reach the screen before
// the app replaces it, so first paint never waits for the bundle. Waiting on
// the first-contentful-paint entry (with a timeout fallback) is more reliable
// than counting animation frames, which can all elapse before the compositor
// presents anything.
const afterFirstPaint = new Promise<void>((resolve) => {
  const done = () => {
    clearTimeout(timer)
    resolve()
  }
  const timer = setTimeout(done, 1000)
  try {
    if (
      performance
        .getEntriesByType('paint')
        .some((e) => e.name === 'first-contentful-paint')
    ) {
      done()
      return
    }
    const observer = new PerformanceObserver((list) => {
      if (list.getEntries().some((e) => e.name === 'first-contentful-paint')) {
        observer.disconnect()
        requestAnimationFrame(() => requestAnimationFrame(done))
      }
    })
    observer.observe({ type: 'paint', buffered: true })
  } catch (e) {
    done()
  }
})

const persistedLocale = useLocalesStore(pinia).getLocales
const localeReady =
  persistedLocale && persistedLocale !== i18n.global.locale.value
    ? // Load the persisted locale's messages before first render; only the
      // default locale ships with the entry bundle.
      setLanguage(persistedLocale).catch(() => undefined)
    : Promise.resolve()

Promise.all([afterFirstPaint, localeReady]).then(() => app.mount('#app'))
