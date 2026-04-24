import { Client } from '@stomp/stompjs'
import { useCallback, useEffect, useRef, useState } from 'react'
import SockJS from 'sockjs-client'

export const useWebsocket = () => {
  const [isConnected, setIsConnected] = useState(false)
  const clientRef = useRef<Client | null>(null)

  useEffect(() => {
    const client = new Client({
      webSocketFactory: () =>
        new SockJS('https://api.cryptoviz.bryan-ferrando.fr/ws'),
      onConnect: () => {
        setIsConnected(true)
      },
      onDisconnect: () => {
        setIsConnected(false)
      }
    })

    clientRef.current = client
    client.activate()

    return () => {
      void client.deactivate()
    }
  }, [])

  const subscribe = useCallback(
    (destination: string, callback: (message: string) => void) => {
      if (clientRef.current && isConnected) {
        return clientRef.current.subscribe(destination, message => {
          const data = message.body
          callback(data)
        })
      }
    },
    [isConnected]
  )

  const publish = useCallback(
    (destination: string, body: unknown) => {
      if (clientRef.current && isConnected) {
        console.log('Publishing message:', body)
        clientRef.current.publish({
          destination,
          body: JSON.stringify(body)
        })
      }
    },
    [isConnected]
  )

  return { isConnected, subscribe, publish }
}
