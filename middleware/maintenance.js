import { AppEnv } from '~/services/app-env/AppEnv'

export default function ({ redirect, route }) {
  const isMaintenance = AppEnv.maintenance
  if (isMaintenance) {
    return redirect('/maintenance')
  }
  if (isMaintenance === false && route.path === '/maintenance') {
    return redirect('/')
  }
}
