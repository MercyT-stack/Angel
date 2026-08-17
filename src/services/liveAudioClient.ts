/**
 * Live Audio Client for Gemini Multimodal Live API
 * Provides low-latency 16kHz PCM streaming capture and 24kHz gapless playback
 */

export interface LiveAudioCallbacks {
  onStatusChange: (status: 'disconnected' | 'connecting' | 'connected' | 'error') => void;
  onAngelStateChange: (state: 'idle' | 'listening' | 'thinking' | 'speaking' | 'interrupted' | 'muted') => void;
  onUserTranscript: (text: string) => void;
  onAngelTranscript: (text: string) => void;
  onTurnComplete: () => void;
  onError: (errorMsg: string) => void;
  onAudioLevel: (inputLevel: number, outputLevel: number) => void;
}

export class LiveAudioClient {
  private ws: WebSocket | null = null;
  private inputAudioCtx: AudioContext | null = null;
  private outputAudioCtx: AudioContext | null = null;
  private inputAnalyser: AnalyserNode | null = null;
  private outputAnalyser: AnalyserNode | null = null;
  private inputGainNode: GainNode | null = null;
  private outputGainNode: GainNode | null = null;
  private mediaStream: MediaStream | null = null;
  private scriptProcessor: ScriptProcessorNode | null = null;
  private sourceNode: MediaStreamAudioSourceNode | null = null;
  
  private nextStartTime: number = 0;
  private activeSources: AudioBufferSourceNode[] = [];
  private callbacks: LiveAudioCallbacks;
  
  private isMuted: boolean = false;
  private isPushToTalkActive: boolean = false;
  private pushToTalkMode: boolean = false;
  private playbackSpeed: number = 1.0;
  private levelIntervalId: number | null = null;
  private isConnecting: boolean = false;
  private isDisconnected: boolean = false;

  constructor(callbacks: LiveAudioCallbacks) {
    this.callbacks = callbacks;
  }

  private createSafeAudioContext(sampleRate?: number): AudioContext {
    const AudioCtxClass = window.AudioContext || (window as any).webkitAudioContext;
    if (!AudioCtxClass) {
      throw new Error('Web Audio API is not supported in this browser.');
    }
    if (sampleRate) {
      try {
        return new AudioCtxClass({ sampleRate });
      } catch (e) {
        console.warn(`AudioContext with sampleRate ${sampleRate} unsupported, using default sample rate:`, e);
      }
    }
    return new AudioCtxClass();
  }

  public async connect(): Promise<void> {
    if (this.isConnecting) return;
    this.isConnecting = true;
    this.isDisconnected = false;

    this.callbacks.onStatusChange('connecting');
    this.callbacks.onAngelStateChange('thinking');

    try {
      // 1. Setup AudioContexts safely
      this.inputAudioCtx = this.createSafeAudioContext(16000);
      this.outputAudioCtx = this.createSafeAudioContext(24000);

      // Resume AudioContexts if suspended (browser autoplay policy)
      if (this.inputAudioCtx.state === 'suspended') {
        await this.inputAudioCtx.resume();
      }
      if (this.outputAudioCtx.state === 'suspended') {
        await this.outputAudioCtx.resume();
      }

      if (this.isDisconnected) {
        this.cleanupResources();
        return;
      }

      // Output chain
      this.outputGainNode = this.outputAudioCtx.createGain();
      this.outputGainNode.gain.value = 1.0;
      this.outputAnalyser = this.outputAudioCtx.createAnalyser();
      this.outputAnalyser.fftSize = 128;
      this.outputGainNode.connect(this.outputAnalyser);
      this.outputAnalyser.connect(this.outputAudioCtx.destination);

      // 2. Setup Mic Stream with getUserMedia
      let stream: MediaStream;
      try {
        stream = await navigator.mediaDevices.getUserMedia({
          audio: {
            channelCount: 1,
            sampleRate: 16000,
            echoCancellation: true,
            noiseSuppression: true,
            autoGainControl: true,
          },
        });
      } catch (micErr: any) {
        if (this.isDisconnected) return;
        throw new Error(micErr?.message || 'Microphone access denied or unavailable');
      }

      // Check if disconnected during async getUserMedia prompt
      if (this.isDisconnected) {
        stream.getTracks().forEach((t) => t.stop());
        this.cleanupResources();
        return;
      }

      this.mediaStream = stream;

      // Ensure inputAudioCtx is valid before creating media stream source
      if (!this.inputAudioCtx || this.inputAudioCtx.state === 'closed') {
        this.inputAudioCtx = this.createSafeAudioContext(16000);
        if (this.inputAudioCtx.state === 'suspended') {
          await this.inputAudioCtx.resume();
        }
      }

      if (!this.inputAudioCtx) {
        throw new Error('Failed to initialize AudioContext');
      }

      this.sourceNode = this.inputAudioCtx.createMediaStreamSource(this.mediaStream);
      this.inputGainNode = this.inputAudioCtx.createGain();
      this.inputGainNode.gain.value = 1.0;

      this.inputAnalyser = this.inputAudioCtx.createAnalyser();
      this.inputAnalyser.fftSize = 128;

      // 4096 buffer size gives ~256ms chunk duration at 16kHz
      this.scriptProcessor = this.inputAudioCtx.createScriptProcessor(4096, 1, 1);

      this.sourceNode.connect(this.inputGainNode);
      this.inputGainNode.connect(this.inputAnalyser);
      this.inputAnalyser.connect(this.scriptProcessor);
      this.scriptProcessor.connect(this.inputAudioCtx.destination);

      // 3. Connect WebSocket to backend Live proxy
      const protocol = window.location.protocol === 'https:' ? 'wss:' : 'ws:';
      const wsUrl = `${protocol}//${window.location.host}/api/live-ws`;

      const ws = new WebSocket(wsUrl);
      this.ws = ws;

      this.ws.onopen = () => {
        console.log('Connected to Angel Live WebSocket');
      };

      this.ws.onmessage = (event) => {
        try {
          const data = JSON.parse(event.data);

          if (data.type === 'ready') {
            this.callbacks.onStatusChange('connected');
            this.callbacks.onAngelStateChange('listening');
          } else if (data.type === 'audio' && data.audio) {
            this.callbacks.onAngelStateChange('speaking');
            this.playAudioChunk(data.audio);
          } else if (data.type === 'input_transcription') {
            this.callbacks.onUserTranscript(data.text);
          } else if (data.type === 'output_transcription') {
            this.callbacks.onAngelTranscript(data.text);
          } else if (data.type === 'turn_complete') {
            this.callbacks.onTurnComplete();
            if (this.activeSources.length === 0) {
              this.callbacks.onAngelStateChange('listening');
            }
          } else if (data.type === 'interrupted') {
            this.handleInterruption();
          } else if (data.type === 'error') {
            this.callbacks.onError(data.message || 'Live session error');
          }
        } catch (err) {
          console.error('Error handling WebSocket message:', err);
        }
      };

      this.ws.onerror = (err) => {
        console.error('WebSocket error:', err);
        if (!this.isDisconnected) {
          this.callbacks.onError('WebSocket connection error');
          this.callbacks.onStatusChange('error');
        }
      };

      this.ws.onclose = () => {
        console.log('WebSocket closed');
        if (!this.isDisconnected) {
          this.callbacks.onStatusChange('disconnected');
          this.callbacks.onAngelStateChange('idle');
        }
      };

      // 4. Capture Mic Audio & Stream PCM 16kHz
      this.scriptProcessor.onaudioprocess = (e) => {
        if (!this.ws || this.ws.readyState !== WebSocket.OPEN) return;
        if (this.isDisconnected) return;

        // Push to talk check
        if (this.pushToTalkMode && !this.isPushToTalkActive) {
          return;
        }

        if (this.isMuted) {
          return;
        }

        const inputData = e.inputBuffer.getChannelData(0);
        const actualSampleRate = this.inputAudioCtx?.sampleRate || 16000;
        const downsampled = this.downsampleBuffer(inputData, actualSampleRate, 16000);
        const pcmBuffer = this.floatTo16BitPCM(downsampled);
        const base64 = this.base64EncodeArrayBuffer(pcmBuffer);

        this.ws.send(
          JSON.stringify({
            type: 'audio',
            audio: base64,
          })
        );
      };

      // Start Level Monitor for Visualizers
      this.startLevelMonitor();
      this.isConnecting = false;

    } catch (error: any) {
      this.isConnecting = false;
      if (this.isDisconnected) return;

      console.error('Failed to start Live Audio Client:', error);
      this.callbacks.onError(error.message || 'Failed to initialize audio or microphone');
      this.callbacks.onStatusChange('error');
      this.disconnect();
    }
  }

  private startLevelMonitor() {
    if (this.levelIntervalId) clearInterval(this.levelIntervalId);

    const inputDataArray = new Uint8Array(64);
    const outputDataArray = new Uint8Array(64);

    this.levelIntervalId = window.setInterval(() => {
      let inputLevel = 0;
      let outputLevel = 0;

      if (this.inputAnalyser && !this.isMuted && (!this.pushToTalkMode || this.isPushToTalkActive)) {
        this.inputAnalyser.getByteFrequencyData(inputDataArray);
        let sum = 0;
        for (let i = 0; i < inputDataArray.length; i++) {
          sum += inputDataArray[i];
        }
        inputLevel = sum / (inputDataArray.length * 255);
      }

      if (this.outputAnalyser) {
        this.outputAnalyser.getByteFrequencyData(outputDataArray);
        let sum = 0;
        for (let i = 0; i < outputDataArray.length; i++) {
          sum += outputDataArray[i];
        }
        outputLevel = sum / (outputDataArray.length * 255);

        // If Angel is speaking, keep state active
        if (outputLevel > 0.05 && this.activeSources.length > 0) {
          this.callbacks.onAngelStateChange('speaking');
        } else if (this.activeSources.length === 0 && !this.isMuted) {
          if (inputLevel > 0.08) {
            this.callbacks.onAngelStateChange('listening');
          }
        }
      }

      this.callbacks.onAudioLevel(inputLevel, outputLevel);
    }, 40);
  }

  private playAudioChunk(base64Audio: string): void {
    if (!this.outputAudioCtx || !this.outputGainNode) return;

    try {
      const binaryString = atob(base64Audio);
      const len = binaryString.length;
      const bytes = new Uint8Array(len);
      for (let i = 0; i < len; i++) {
        bytes[i] = binaryString.charCodeAt(i);
      }

      const int16Array = new Int16Array(bytes.buffer);
      const float32Array = new Float32Array(int16Array.length);

      for (let i = 0; i < int16Array.length; i++) {
        const sample = int16Array[i];
        float32Array[i] = sample < 0 ? sample / 32768 : sample / 32767;
      }

      const audioBuffer = this.outputAudioCtx.createBuffer(1, float32Array.length, 24000);
      audioBuffer.getChannelData(0).set(float32Array);

      const sourceNode = this.outputAudioCtx.createBufferSource();
      sourceNode.buffer = audioBuffer;
      sourceNode.playbackRate.value = this.playbackSpeed;
      sourceNode.connect(this.outputGainNode);

      const currentTime = this.outputAudioCtx.currentTime;
      // Add slight jitter buffer (40ms) if scheduling first chunk or fallen behind
      if (this.nextStartTime < currentTime) {
        this.nextStartTime = currentTime + 0.04;
      }

      sourceNode.start(this.nextStartTime);
      const effectiveDuration = audioBuffer.duration / Math.max(0.2, this.playbackSpeed);
      this.nextStartTime += effectiveDuration;
      this.activeSources.push(sourceNode);

      sourceNode.onended = () => {
        const index = this.activeSources.indexOf(sourceNode);
        if (index !== -1) {
          this.activeSources.splice(index, 1);
        }
        if (this.activeSources.length === 0) {
          this.callbacks.onAngelStateChange(this.isMuted ? 'muted' : 'listening');
        }
      };
    } catch (e) {
      console.error('Error decoding/playing audio chunk:', e);
    }
  }

  public handleInterruption(): void {
    this.callbacks.onAngelStateChange('interrupted');
    for (const src of this.activeSources) {
      try {
        src.stop();
        src.disconnect();
      } catch (e) {
        // ignore
      }
    }
    this.activeSources = [];
    this.nextStartTime = 0;
    setTimeout(() => {
      if (this.activeSources.length === 0) {
        this.callbacks.onAngelStateChange(this.isMuted ? 'muted' : 'listening');
      }
    }, 400);
  }

  public sendText(text: string): void {
    if (this.ws && this.ws.readyState === WebSocket.OPEN) {
      this.callbacks.onAngelStateChange('thinking');
      this.ws.send(JSON.stringify({ type: 'text', text }));
    }
  }

  public sendImageFrame(base64Jpeg: string): void {
    if (this.ws && this.ws.readyState === WebSocket.OPEN) {
      this.ws.send(JSON.stringify({ type: 'video', image: base64Jpeg }));
    }
  }

  public setMuted(muted: boolean): void {
    this.isMuted = muted;
    if (muted) {
      this.callbacks.onAngelStateChange('muted');
    } else {
      this.callbacks.onAngelStateChange(this.activeSources.length > 0 ? 'speaking' : 'listening');
    }
  }

  public setPushToTalk(enabled: boolean): void {
    this.pushToTalkMode = enabled;
  }

  public setPushToTalkActive(active: boolean): void {
    this.isPushToTalkActive = active;
  }

  public setMicGain(value: number): void {
    if (this.inputGainNode) {
      this.inputGainNode.gain.value = value;
    }
  }

  public setOutputVolume(value: number): void {
    if (this.outputGainNode) {
      this.outputGainNode.gain.value = value;
    }
  }

  public setPlaybackSpeed(speed: number): void {
    this.playbackSpeed = Math.max(0.5, Math.min(2.0, speed));
    for (const src of this.activeSources) {
      try {
        src.playbackRate.value = this.playbackSpeed;
      } catch (e) {
        // ignore
      }
    }
  }

  public disconnect(): void {
    this.isDisconnected = true;
    this.isConnecting = false;
    this.cleanupResources();
    this.callbacks.onStatusChange('disconnected');
    this.callbacks.onAngelStateChange('idle');
  }

  private cleanupResources(): void {
    if (this.levelIntervalId) {
      clearInterval(this.levelIntervalId);
      this.levelIntervalId = null;
    }

    for (const src of this.activeSources) {
      try {
        src.stop();
        src.disconnect();
      } catch (e) {
        // ignore
      }
    }
    this.activeSources = [];

    if (this.scriptProcessor) {
      try {
        this.scriptProcessor.disconnect();
      } catch (e) {}
      this.scriptProcessor = null;
    }
    if (this.sourceNode) {
      try {
        this.sourceNode.disconnect();
      } catch (e) {}
      this.sourceNode = null;
    }
    if (this.inputGainNode) {
      try {
        this.inputGainNode.disconnect();
      } catch (e) {}
      this.inputGainNode = null;
    }
    if (this.outputGainNode) {
      try {
        this.outputGainNode.disconnect();
      } catch (e) {}
      this.outputGainNode = null;
    }
    if (this.inputAnalyser) {
      try {
        this.inputAnalyser.disconnect();
      } catch (e) {}
      this.inputAnalyser = null;
    }
    if (this.outputAnalyser) {
      try {
        this.outputAnalyser.disconnect();
      } catch (e) {}
      this.outputAnalyser = null;
    }
    if (this.mediaStream) {
      try {
        this.mediaStream.getTracks().forEach((t) => t.stop());
      } catch (e) {}
      this.mediaStream = null;
    }
    if (this.inputAudioCtx) {
      try {
        if (this.inputAudioCtx.state !== 'closed') {
          this.inputAudioCtx.close();
        }
      } catch (e) {}
      this.inputAudioCtx = null;
    }
    if (this.outputAudioCtx) {
      try {
        if (this.outputAudioCtx.state !== 'closed') {
          this.outputAudioCtx.close();
        }
      } catch (e) {}
      this.outputAudioCtx = null;
    }
    if (this.ws) {
      try {
        this.ws.close();
      } catch (e) {}
      this.ws = null;
    }
  }

  // Utilities
  private downsampleBuffer(buffer: Float32Array, inputRate: number, outputRate: number = 16000): Float32Array {
    if (inputRate === outputRate || buffer.length === 0) {
      return buffer;
    }
    if (inputRate < outputRate) {
      return buffer;
    }
    const ratio = inputRate / outputRate;
    const newLength = Math.round(buffer.length / ratio);
    const result = new Float32Array(newLength);
    let offsetResult = 0;
    let offsetBuffer = 0;
    while (offsetResult < result.length) {
      const nextOffsetBuffer = Math.round((offsetResult + 1) * ratio);
      let accum = 0;
      let count = 0;
      for (let i = offsetBuffer; i < nextOffsetBuffer && i < buffer.length; i++) {
        accum += buffer[i];
        count++;
      }
      result[offsetResult] = count > 0 ? accum / count : 0;
      offsetResult++;
      offsetBuffer = nextOffsetBuffer;
    }
    return result;
  }

  private floatTo16BitPCM(float32Array: Float32Array): ArrayBuffer {
    const buffer = new ArrayBuffer(float32Array.length * 2);
    const view = new DataView(buffer);
    for (let i = 0; i < float32Array.length; i++) {
      const s = Math.max(-1, Math.min(1, float32Array[i]));
      view.setInt16(i * 2, s < 0 ? s * 0x8000 : s * 0x7fff, true); // Little-endian
    }
    return buffer;
  }

  private base64EncodeArrayBuffer(buffer: ArrayBuffer): string {
    let binary = '';
    const bytes = new Uint8Array(buffer);
    const len = bytes.byteLength;
    for (let i = 0; i < len; i++) {
      binary += String.fromCharCode(bytes[i]);
    }
    return window.btoa(binary);
  }
}
