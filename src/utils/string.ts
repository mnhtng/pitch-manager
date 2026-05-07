import { HEADER_TITLES } from '@/constants/header'

export const getScreenTitle = (routeName: string) => {
    const routeKey = routeName === '/' ? 'index' : routeName.replace('/', '') as keyof typeof HEADER_TITLES;
    const appName = HEADER_TITLES[routeKey] ?? routeKey;
    return appName;
}
