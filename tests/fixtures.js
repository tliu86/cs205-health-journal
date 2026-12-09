import {test as base} from '@playwright/test'
import {fork} from 'node:child_process'
import {once} from 'node:events'
import {mkdtemp,rm} from 'node:fs/promises'
import {tmpdir} from 'node:os'
import {join} from 'node:path'

export {expect} from '@playwright/test'
export const test = base.extend({
  app: async ({}, use) => {
    const directory = await mkdtemp(join(tmpdir(),'cs205-suite-'))
    let child
    async function stop() {
      if (!child || child.exitCode !== null || child.signalCode) return
      const exited = once(child,'exit')
      child.disconnect()
      await exited
    }
    async function start() {
      child = fork(new URL('./server.js',import.meta.url),[],{
        env:{...process.env,JOURNAL_DATA_DIR:directory}
      })
      return new Promise((resolve,reject) => {
        child.once('error',reject)
        child.once('exit',code=>reject(Error('Test server exited: '+code)))
        child.once('message',resolve)
      })
    }
    try {
      const app = {url:await start(),async restart(){await stop();this.url=await start()}}
      await use(app)
    } finally {
      await stop()
      await rm(directory,{recursive:true,force:true,maxRetries:3})
    }
  }
})
