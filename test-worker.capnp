using Workerd = import "/workerd/workerd.capnp";
const config :Workerd.Config = (
 services = [(name = "calendar-test",worker = (
  compatibilityDate = "2026-01-01",
  modules = [
   (name = "test-worker.mjs",esModule = embed "test-worker.mjs"),
   (name = "worker.mjs",esModule = embed "worker.mjs"),
   (name = "calendar.mjs",esModule = embed "calendar.mjs")
  ],
  bindings = [(name = "DIARY",durableObjectNamespace = (className = "Diary"))],
  durableObjectNamespaces = [(className = "Diary",uniqueKey = "test-only",enableSql = true)],
  durableObjectStorage = (localDisk = "testdata")
 )), (name = "testdata", disk = (writable = true))]
);
