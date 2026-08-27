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

import { createI18n } from 'vue-i18n'
import zh_CN from './zh_CN'

// Only the default locale is bundled with the entry; other locales are
// loaded on demand so their message data stays off the boot critical path.
const i18n = createI18n({
  legacy: false,
  globalInjection: true,
  locale: 'zh_CN',
  fallbackLocale: 'zh_CN',
  messages: {
    zh_CN
  }
})

const localeLoaders: Record<string, () => Promise<{ default: any }>> = {
  en_US: () => import('./en_US')
}

export async function setLanguage(locale: string): Promise<void> {
  const global = i18n.global as unknown as {
    availableLocales: string[]
    setLocaleMessage: (locale: string, messages: any) => void
    locale: { value: string }
  }
  if (!global.availableLocales.includes(locale)) {
    const loader = localeLoaders[locale]
    if (loader) {
      const messages = await loader()
      global.setLocaleMessage(locale, messages.default)
    }
  }
  global.locale.value = locale
}

export default i18n
