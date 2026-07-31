import { sessionStore } from "../stores/session";
import { convertUrlSafeToStandardBase64 } from "./function";
import toast from "./notify";

declare const Fingerprint: any;

class FingerprintSDK {
  private sdk: any;
  private static instance: FingerprintSDK | null = null;
  public isReady: boolean = false;
  private acquisitionStarted: boolean = false;
  private lifecycle: Promise<void> = Promise.resolve();
  private myval: any = null;

  constructor() {
    if (typeof Fingerprint === "undefined" || !Fingerprint.WebApi) {
      this.sdk = null;
      return;
    }

    this.sdk = new Fingerprint.WebApi();
    if(!this.sdk) {
      return;
    }
    this.sdk.onDeviceConnected = (e: any) => {
      this.isReady = true;
      console.log("Device connected", e);
    };
    this.sdk.onDeviceDisconnected = (e: any) => {
      this.isReady = false;
      this.acquisitionStarted = false;
      toast.error("Perangkat sidik jari tidak terhubung. Silahkan tutup aplikasi dan coba lagi.");
      console.log("Device disconnected", e);
    };
    this.sdk.onCommunicationFailed = (e: any) => {
      this.isReady = false;
      this.acquisitionStarted = false;
      toast.error("Perangkat sidik jari tidak terhubung. Silahkan tutup aplikasi dan coba lagi.");
      console.log("Communication failed", e);
    };
    this.sdk.onSamplesAcquired = (s: any) => {
      try {
        const data = JSON.parse(s.samples);
        const result = data?.[0]?.Data;
        const converted = typeof result === "string"
          ? convertUrlSafeToStandardBase64(result)
          : null;

        if (!converted) {
          return;
        }

        sessionStore().setFingerprint(converted);
      } catch (error) {
        console.error("Fingerprint sample could not be read", error);
        toast.error("Sampel sidik jari tidak dapat dibaca. Silakan scan ulang.");
      }
    };
    this.sdk.onQualityReported = (e: any) => {
      const quality = Fingerprint.QualityCode[e.quality];
      if (quality && quality !== "Good") {
        console.warn("Fingerprint quality:", quality);
      }
    };
  }

  public static getInstance(): FingerprintSDK {
    if (this.instance === null) {
      this.instance = new FingerprintSDK();
    }
    return this.instance;
  }

  private queueLifecycle(operation: () => Promise<void>): Promise<void> {
    const next = this.lifecycle
      .catch(() => undefined)
      .then(operation);

    this.lifecycle = next.catch(() => undefined);
    return next;
  }

  startCapture(): Promise<void> {
    return this.queueLifecycle(async () => {
      if (!this.sdk) {
        throw new Error("SDK fingerprint tidak tersedia");
      }
      if (this.acquisitionStarted) {
        return;
      }

      try {
        await this.sdk.startAcquisition(
          Fingerprint.SampleFormat.Intermediate,
          this.myval
        );
        this.acquisitionStarted = true;
      } catch (error) {
        this.acquisitionStarted = false;
        throw error;
      }
    });
  }

  stopCapture(): Promise<void> {
    return this.queueLifecycle(async () => {
      if (!this.sdk || !this.acquisitionStarted) {
        this.acquisitionStarted = false;
        return;
      }

      try {
        await this.sdk.stopAcquisition();
      } finally {
        this.acquisitionStarted = false;
      }
    });
  }

  getInfo() {
    if (!this.sdk) {
      return Promise.reject(new Error("SDK fingerprint tidak tersedia"));
    }
    return this.sdk.enumerateDevices();
  }
}

export default FingerprintSDK;
